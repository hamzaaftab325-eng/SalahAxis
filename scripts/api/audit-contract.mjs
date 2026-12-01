import assert from "node:assert/strict";
import { validate } from "./schema-check.mjs";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

async function walk(path) {
  const files = [];
  for (const item of await readdir(path, { withFileTypes: true })) {
    const full = join(path, item.name);
    if (item.isDirectory()) files.push(...(await walk(full)));
    else if (item.name === "route.ts") files.push(full);
  }
  return files;
}
const manifest = JSON.parse(
  await readFile("docs/phase-07-endpoints.json", "utf8"),
);
const spec = JSON.parse(await readFile("docs/openapi.json", "utf8"));
const actual = (await walk("src/app/v1")).sort();
assert.deepEqual(
  [...new Set(manifest.inventory.map((item) => item.source))].sort(),
  actual,
);
assert.deepEqual(
  Object.keys(spec.paths).sort(),
  manifest.inventory.map((item) => item.path).sort(),
);
// Regression controls: reject missing fields, ambiguous unions and unknown vocabulary.
validate(
  { status: "unavailable", reason: "test" },
  spec.components.schemas.Error,
  spec,
);
assert.throws(() =>
  validate({ status: "unavailable" }, spec.components.schemas.Error, spec),
);
assert.throws(() =>
  validate(1, { oneOf: [{ type: "number" }, { type: "integer" }] }, spec),
);
assert.throws(() => validate(1, { unsupportedKeyword: true }, spec));
const ids = new Set();
for (const item of manifest.inventory) {
  const operation = spec.paths[item.path][item.method];
  assert.ok(operation);
  assert.ok(!ids.has(operation.operationId));
  ids.add(operation.operationId);
  for (const match of item.path.matchAll(/\{([^}]+)\}/g)) {
    assert.ok(
      operation.parameters.some(
        (p) => p.in === "path" && p.name === match[1] && p.required,
      ),
    );
  }
  const source = await readFile(item.source, "utf8");
  assert.ok(
    source.includes("withApiPolicy(") && source.includes("function OPTIONS("),
  );
  assert.ok(source.includes("maxDuration = 30"));
}
console.log(
  JSON.stringify(
    {
      contract: manifest.version,
      routeFiles: actual.length,
      documentedOperations: ids.size,
      scope: "Structural inventory, not full external schema parity",
    },
    null,
    2,
  ),
);
