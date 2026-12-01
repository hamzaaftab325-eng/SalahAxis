import assert from "node:assert/strict";
import { test } from "node:test";
import { referenceFailures } from "./reference-gate.mjs";

const passed = {
  requests: 2,
  captured: 2,
  errors: 0,
  differences: 0,
  requiresReview: 0,
  wireDifferences: 0,
  wireUnresolved: 0,
};

test("complete exact comparison passes", () => {
  assert.deepEqual(referenceFailures(passed, 22, 11), []);
});

test("a wire mismatch cannot pass with exact raw timestamps", () => {
  assert.deepEqual(referenceFailures({ ...passed, wireDifferences: 1 }, 22, 11), [
    "Reference-format differences: 1",
  ]);
});

test("raw differences and polar review still block exact parity", () => {
  assert.deepEqual(
    referenceFailures({ ...passed, differences: 1, requiresReview: 53 }, 22, 11),
    ["Raw timestamp differences: 1", "Unresolved event comparisons: 53"],
  );
});

test("missing captures and fields fail independently", () => {
  assert.deepEqual(
    referenceFailures({ ...passed, captured: 1, errors: 1 }, 11, 11),
    ["Incomplete reference capture", "Incomplete field coverage"],
  );
});

test("unresolved serialized values cannot silently pass", () => {
  assert.deepEqual(referenceFailures({ ...passed, wireUnresolved: 1 }, 22, 11), [
    "Unresolved reference formats: 1",
  ]);
});
