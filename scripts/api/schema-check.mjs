import assert from "node:assert/strict";

// Fail-closed evaluator for the JSON Schema vocabulary used in our response
// contract. This is not a general OpenAPI or JSON Schema implementation.
const supported = new Set([
  "$ref",
  "type",
  "required",
  "properties",
  "additionalProperties",
  "oneOf",
  "allOf",
  "enum",
  "const",
  "minimum",
  "maximum",
  "exclusiveMaximum",
  "minItems",
  "maxItems",
  "items",
  "format",
  "description",
]);
export function validate(value, schema, spec, path = "$", depth = 0) {
  assert.ok(
    schema && typeof schema === "object" && depth < 64,
    path + " invalid schema",
  );
  for (const key of Object.keys(schema))
    assert.ok(supported.has(key), path + " unsupported schema keyword: " + key);
  const child = (v, s, p = path) => validate(v, s, spec, p, depth + 1);
  if (schema.$ref) {
    assert.match(schema.$ref, /^#\/components\/schemas\/[A-Za-z0-9]+$/);
    child(value, spec.components.schemas[schema.$ref.split("/").at(-1)]);
  }
  if (schema.allOf) for (const rule of schema.allOf) child(value, rule);
  if (schema.oneOf) {
    let matches = 0;
    const errors = [];
    for (const rule of schema.oneOf) {
      try {
        child(value, rule);
        matches++;
      } catch (error) {
        errors.push(error.message);
      }
    }
    assert.equal(matches, 1, path + " oneOf mismatch: " + errors.join("; "));
  }
  if (Object.hasOwn(schema, "const"))
    assert.deepEqual(value, schema.const, path);
  if (schema.enum) assert.ok(schema.enum.includes(value), path + " enum");
  if (schema.type) {
    const types = {
      object:
        value !== null && typeof value === "object" && !Array.isArray(value),
      array: Array.isArray(value),
      string: typeof value === "string",
      integer: Number.isSafeInteger(value),
      number: typeof value === "number" && Number.isFinite(value),
      boolean: typeof value === "boolean",
      null: value === null,
    };
    assert.ok(types[schema.type] === true, path + " expected " + schema.type);
  }
  for (const key of schema.required ?? [])
    assert.ok(Object.hasOwn(value, key), path + " missing " + key);
  for (const [key, rule] of Object.entries(schema.properties ?? {}))
    if (Object.hasOwn(value, key)) child(value[key], rule, path + "." + key);
  if (schema.additionalProperties === false)
    for (const key of Object.keys(value))
      assert.ok(
        Object.hasOwn(schema.properties ?? {}, key),
        path + " extra " + key,
      );
  if (schema.items)
    value.forEach((item, index) =>
      child(item, schema.items, path + "[" + index + "]"),
    );
  if (schema.minItems !== undefined)
    assert.ok(value.length >= schema.minItems, path);
  if (schema.maxItems !== undefined)
    assert.ok(value.length <= schema.maxItems, path);
  if (schema.minimum !== undefined) assert.ok(value >= schema.minimum, path);
  if (schema.maximum !== undefined) assert.ok(value <= schema.maximum, path);
  if (schema.exclusiveMaximum !== undefined)
    assert.ok(value < schema.exclusiveMaximum, path);
  if (schema.format) {
    assert.equal(schema.format, "date-time");
    assert.ok(
      typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(
          value,
        ) &&
        Number.isFinite(Date.parse(value)),
      path + " date-time",
    );
  }
}

export function validateResponse(
  spec,
  operation,
  method,
  status,
  contentType,
  body,
) {
  const response =
    spec.paths[operation]?.[method.toLowerCase()]?.responses[String(status)];
  assert.ok(response, operation + " undocumented HTTP " + status);
  const media = contentType.split(";")[0];
  const schema = response.content?.[media]?.schema;
  assert.ok(schema, operation + " undocumented content type " + media);
  validate(
    media === "application/json" ? JSON.parse(body) : body,
    schema,
    spec,
  );
}
