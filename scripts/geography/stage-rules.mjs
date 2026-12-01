// Build-time compilation of the exact IANA release; no runtime compiler or network.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  realpath,
  rm,
  writeFile,
  copyFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, relative } from "node:path";

const version = "2026f";
const reviewed = JSON.parse(
  await readFile("docs/phase-04-rule-release.json", "utf8"),
);
const sources = {
  tzcode:
    "eefcea60c37857214e1eba768d1bbd096de2a8f5afc9a776555552922cc174b32892d7442097b699b77efcba4d85649ed7d13e752ffdbcaad1050749c6c7b5aa",
  tzdata:
    "26189803c8b3e903dcc467404e2feefb7d190cb1870249a23577ce31e9dcbf187e4704e0b45c8d1366d1c501bb5b53a2e80f8e2828b2163be15e532f6acab52d",
};
const start = Date.UTC(1800, 0, 1) / 1000;
const end = Date.UTC(2101, 0, 1) / 1000;
const limit = 2 * 1024 * 1024;
const names = /^[A-Za-z][A-Za-z0-9._+-]*(\/[A-Za-z0-9._+-]+)*$/u;
const inputFiles = [
  "africa",
  "antarctica",
  "asia",
  "australasia",
  "europe",
  "northamerica",
  "southamerica",
  "etcetera",
  "backward",
  "factory",
];
const scratch = await mkdtemp(join(tmpdir(), "salahaxis-tzdb-"));
const source = join(scratch, "source");
const bounded = join(scratch, "bounded");
const output = resolve("generated/geography");
const reference = process.argv[2] ? resolve(process.argv[2]) : undefined;
await mkdir(source);
await mkdir(bounded);
async function download(kind, hash) {
  const filename = kind + version + ".tar.gz";
  const response = await fetch(
    "https://data.iana.org/time-zones/releases/" + filename,
    { signal: AbortSignal.timeout(120_000) },
  );
  if (!response.ok || !response.body)
    throw new Error("Cannot acquire " + filename);
  const chunks = [];
  let total = 0;
  for await (const chunk of response.body) {
    total += chunk.byteLength;
    if (total > limit)
      throw new Error("IANA source exceeds acquisition budget");
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  assert.equal(createHash("sha512").update(bytes).digest("hex"), hash);
  const path = join(scratch, filename);
  await writeFile(path, bytes, { flag: "wx" });
  // Only exact, verified publisher archives are extracted.
  execFileSync("tar", ["-xzf", path, "-C", source]);
}
function header(bytes, at) {
  assert.equal(bytes.subarray(at, at + 4).toString("ascii"), "TZif");
  const counts = Array.from({ length: 6 }, (_, i) =>
    bytes.readUInt32BE(at + 20 + i * 4),
  );
  const [ut, std, leap, time, type, chars] = counts;
  assert.ok(
    type > 0 && type <= 256 && time < 10000 && chars < 65536 && leap === 0,
  );
  return { ut, std, leap, time, type, chars };
}
function blockSize(h, width) {
  return (
    h.time * (width + 1) +
    h.type * 6 +
    h.chars +
    h.leap * (width + 4) +
    h.std +
    h.ut
  );
}
function parseTzif(bytes) {
  const first = header(bytes, 0);
  const secondAt = 44 + blockSize(first, 4);
  const h = header(bytes, secondAt);
  const at = secondAt + 44;
  assert.ok(at + blockSize(h, 8) <= bytes.length);
  const seconds = Array.from({ length: h.time }, (_, i) =>
    Number(bytes.readBigInt64BE(at + i * 8)),
  );
  const indicesAt = at + h.time * 8;
  const typesAt = indicesAt + h.time;
  const offsets = Array.from({ length: h.type }, (_, i) =>
    bytes.readInt32BE(typesAt + i * 6),
  );
  assert.ok(offsets.every((o) => Math.abs(o) <= 86400));
  assert.equal(seconds[0], start);
  assert.equal(seconds.at(-1), end);
  assert.ok(
    seconds.every(
      (s, i) => Number.isSafeInteger(s) && (i === 0 || s > seconds[i - 1]),
    ),
  );
  const initial = offsets[bytes[indicesAt]];
  assert.ok(Number.isInteger(initial));
  const table = [initial];
  let previous = initial;
  for (let i = 1; i < seconds.length - 1; i++) {
    const offset = offsets[bytes[indicesAt + i]];
    assert.ok(Number.isInteger(offset));
    if (offset !== previous) {
      table.push(seconds[i], offset);
      previous = offset;
    }
  }
  return table;
}
async function files(dir) {
  const result = [];
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, item.name);
    if (item.isDirectory()) result.push(...(await files(path)));
    else if (item.isFile() || item.isSymbolicLink()) result.push(path);
    else throw new Error("Unexpected TZif entry");
  }
  return result;
}
try {
  for (const [kind, hash] of Object.entries(sources))
    await download(kind, hash);
  assert.equal(
    (await readFile(join(source, "version"), "utf8")).trim(),
    version,
  );
  execFileSync("make", ["CC=cc", "zic"], { cwd: source, stdio: "inherit" });
  const zic = join(source, "zic");
  execFileSync(
    zic,
    ["-b", "fat", "-r", "@" + start + "/@" + end, "-d", bounded, ...inputFiles],
    { cwd: source, stdio: "inherit" },
  );
  if (reference) {
    await mkdir(reference, { recursive: false });
    execFileSync(zic, ["-b", "slim", "-d", reference, ...inputFiles], {
      cwd: source,
      stdio: "inherit",
    });
  }
  const tables = [];
  const tableIds = new Map();
  const zones = {};
  const paths = (await files(bounded)).sort();
  for (const path of paths) {
    const name = relative(bounded, path);
    assert.ok(names.test(name));
    assert.ok((await realpath(path)).startsWith(bounded + "/"));
    const table = parseTzif(await readFile(path));
    const key = JSON.stringify(table);
    let id = tableIds.get(key);
    if (id === undefined) {
      id = tables.length;
      tables.push(table);
      tableIds.set(key, id);
    }
    zones[name] = id;
  }
  assert.ok(Object.keys(zones).length > 500 && tables.length > 250);
  const data = {
    format: "salahaxis-civil-rules-v1",
    version,
    sourceSha512: sources.tzdata,
    start,
    end,
    zones,
    tables,
  };
  const bytes = Buffer.from(JSON.stringify(data) + "\n");
  assert.ok(bytes.length <= 8 * 1024 * 1024);
  const digest = createHash("sha256").update(bytes).digest("hex");
  assert.equal(reviewed.version, version);
  assert.equal(reviewed.sha256, digest);
  assert.equal(reviewed.bytes, bytes.length);
  await mkdir(output, { recursive: true });
  await writeFile(join(output, "civil-rules.json"), bytes, { flag: "wx" });
  await copyFile(join(source, "LICENSE"), join(output, "IANA-LICENSE.txt"));
  console.log(
    JSON.stringify(
      {
        status: "verified-rule-data",
        version,
        sha256: digest,
        bytes: bytes.length,
        zones: Object.keys(zones).length,
        tables: tables.length,
        transitions: tables.reduce((s, t) => s + (t.length - 1) / 2, 0),
        sources,
      },
      null,
      2,
    ),
  );
} finally {
  await rm(scratch, { recursive: true, force: true });
}
