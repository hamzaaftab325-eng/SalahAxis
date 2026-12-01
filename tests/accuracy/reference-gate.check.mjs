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
  const summary = { ...passed, wireDifferences: 1 };
  const actual = referenceFailures(summary, 22, 11);
  assert.deepEqual(actual, ["Reference-format differences: 1"]);
});

test("raw differences and polar review still block exact parity", () => {
  const summary = { ...passed, differences: 1, requiresReview: 53 };
  const actual = referenceFailures(summary, 22, 11);
  const expected = [
    "Raw timestamp differences: 1",
    "Unresolved event comparisons: 53",
  ];
  assert.deepEqual(actual, expected);
});

test("missing captures and fields fail independently", () => {
  const summary = { ...passed, captured: 1, errors: 1 };
  const actual = referenceFailures(summary, 11, 11);
  assert.equal(actual.length, 2);
  assert.equal(actual[0], "Incomplete reference capture");
  assert.equal(actual[1], "Incomplete field coverage");
});

test("unresolved serialized values cannot silently pass", () => {
  const summary = { ...passed, wireUnresolved: 1 };
  const actual = referenceFailures(summary, 22, 11);
  assert.deepEqual(actual, ["Unresolved reference formats: 1"]);
});
