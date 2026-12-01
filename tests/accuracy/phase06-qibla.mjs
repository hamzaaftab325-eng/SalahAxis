import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve, join } from "node:path";
import { writeFile } from "node:fs/promises";

const require = createRequire(import.meta.url);
const { calculateQibla, KAABA } = require(
  join(resolve(process.argv[2]), "engines/qibla/index.js"),
);
assert.deepEqual(KAABA, { latitude: 21.4225, longitude: 39.8262 });
const rad = Math.PI / 180;
const tolerance = 1e-7;
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const vector = (lat, lon) => [
  Math.cos(lat * rad) * Math.cos(lon * rad),
  Math.cos(lat * rad) * Math.sin(lon * rad),
  Math.sin(lat * rad),
];
const target = vector(21.4225, 39.8262);
const pole = [0, 0, 1];
// Independent geometric reference: oriented angle between two great circles.
function reference(latitude, longitude) {
  const origin = vector(latitude, longitude);
  const route = cross(origin, target);
  const meridian = cross(origin, pole);
  const sine = dot(origin, cross(route, meridian));
  const cosine = dot(route, meridian);
  return (Math.atan2(sine, cosine) / rad + 360) % 360;
}
function error(a, b) {
  return Math.abs(((a - b + 540) % 360) - 180);
}
let checks = 0;
let maxError = 0;
function compare(latitude, longitude) {
  const r = calculateQibla({ latitude, longitude });
  assert.equal(r.status, "calculated");
  assert.equal(r.northReference, "true");
  assert.ok(r.direction >= 0 && r.direction < 360);
  const expected = reference(latitude, longitude);
  const difference = error(r.direction, expected);
  assert.ok(
    difference <= tolerance,
    JSON.stringify({ latitude, longitude, difference }),
  );
  maxError = Math.max(maxError, difference);
  checks++;
  return { latitude, longitude, direction: r.direction, reference: expected };
}
for (let latitude = -89; latitude <= 89; latitude++)
  for (let longitude = -180; longitude <= 180; longitude++)
    compare(latitude, longitude);
const fixtures = [
  ["Islamabad", 33.6844, 73.0479],
  ["Karachi", 24.86, 67.01],
  ["London", 51.5074, -0.1278],
  ["New York", 40.7128, -74.006],
  ["Sydney", -33.8688, 151.2093],
  ["Jakarta", -6.2088, 106.8456],
  ["Auckland", -36.8485, 174.7633],
  ["Tromso", 69.6492, 18.9553],
].map(([city, latitude, longitude]) => ({
  city,
  ...compare(latitude, longitude),
}));

for (const latitude of [-89.999, -60, 0, 60, 89.999]) {
  const a = compare(latitude, -180);
  const b = compare(latitude, 180);
  assert.ok(error(a.direction, b.direction) <= tolerance);
}
for (const [latitude, longitude, reason] of [
  [21.4225, 39.8262, "coincident"],
  [-21.4225, -140.1738, "antipodal"],
  [90, 0, "geographic-pole"],
  [-90, 90, "geographic-pole"],
])
  assert.deepEqual(calculateQibla({ latitude, longitude }), {
    status: "unavailable",
    reason,
  });
for (const [latitude, longitude] of [
  [91, 0],
  [0, -181],
  [NaN, 0],
  [0, Infinity],
  ["0", 0],
])
  assert.throws(() => calculateQibla({ latitude, longitude }), RangeError);

const evidence = {
  model: "spherical-great-circle",
  reference: "independent 3D oriented great-circle normals",
  kaaba: KAABA,
  toleranceDegrees: tolerance,
  comparisons: checks,
  maxErrorDegrees: maxError,
  fixtures,
  edgeCases: "coincident, antipodal, poles, date line, malformed inputs",
  scope:
    "same spherical model only; no device sensor or religious authority certification",
};
console.log(JSON.stringify(evidence, null, 2));
await writeFile(process.argv[3], JSON.stringify(evidence, null, 2) + "\n");
