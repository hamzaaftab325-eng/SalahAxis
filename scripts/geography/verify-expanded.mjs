// Independent raw-geometry winding-number reference for the pinned release.
// This tests the transformation and lookup, not the real-world truth of OSM.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { performance } from "node:perf_hooks";
import { localReader } from "./read-local.mjs";

const require = createRequire(import.meta.url);
const [compiled, input, root] = process.argv.slice(2);
if (!compiled || !input || !root)
  throw new Error("Expected compiled, input and output directories");
const { openBoundaryDataset, CivilTimeZone, sha256 } = require(
  join(resolve(compiled), "engines/geography/index.js"),
);
const read = localReader(root);
const manifestBytes = await read("boundaries/manifest.json");
const manifest = JSON.parse(manifestBytes);
const expectedRoot =
  "5e8316d403df83a6869291d53d59163c5ea7b07baffa85e7beb3ca74f97e5776";
assert.equal(await sha256(manifestBytes), expectedRoot);
const boundary = await openBoundaryDataset(read, expectedRoot);
const source = JSON.parse(
  await readFile(join(input, "boundaries.json"), "utf8"),
);
const polygons = [];
let vertices = 0;
const zoneMap = new Map();
for (const feature of source.features) {
  const zone = feature.properties.tzid;
  if (!zoneMap.has(zone)) zoneMap.set(zone, new CivilTimeZone(zone).timeZone);
  const parts =
    feature.geometry.type === "Polygon"
      ? [feature.geometry.coordinates]
      : feature.geometry.coordinates;
  for (const rings of parts) {
    const id = String(polygons.length + 1).padStart(6, "0");
    const bytes = await read(`boundaries/${id}.json.gz`);
    const metadata = manifest.shards[id];
    assert.equal(bytes.length, metadata.bytes);
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      metadata.sha256,
    );
    const parsed = JSON.parse(bytes);
    assert.equal(parsed.features.length, 1);
    assert.equal(parsed.features[0].properties.tzid, zone);
    assert.deepEqual(parsed.features[0].geometry.coordinates, rings);
    let minX = 180,
      maxX = -180,
      minY = 90,
      maxY = -90;
    for (const [x, y] of rings[0]) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    vertices += rings.reduce((sum, ring) => sum + ring.length, 0);
    polygons.push({ zone: zoneMap.get(zone), rings, minX, maxX, minY, maxY });
  }
}
assert.equal(polygons.length, Object.keys(manifest.shards).length);
assert.equal(polygons.length, 1217);
// A separate winding-number implementation, with explicit closed-edge checks.
function ringContains(ring, x, y) {
  let winding = 0;
  for (let i = 1; i < ring.length; i++) {
    const [ax, ay] = ring[i - 1];
    const [bx, by] = ring[i];
    const dx = bx - ax,
      dy = by - ay;
    const cross = dx * (y - ay) - dy * (x - ax);
    const length = Math.hypot(dx, dy);
    if (
      length &&
      Math.abs(cross) <= 1e-9 * length &&
      x >= Math.min(ax, bx) - 1e-9 &&
      x <= Math.max(ax, bx) + 1e-9 &&
      y >= Math.min(ay, by) - 1e-9 &&
      y <= Math.max(ay, by) + 1e-9
    )
      return 2;
    if (ay <= y && by > y && cross > 0) winding++;
    if (ay > y && by <= y && cross < 0) winding--;
  }
  return winding ? 1 : 0;
}
function reference({ longitude, latitude }) {
  if (Math.abs(latitude) === 90) return [];
  const zones = new Set();
  for (const x of Math.abs(longitude) === 180 ? [-180, 180] : [longitude]) {
    for (const p of polygons) {
      if (
        x < p.minX - 1e-9 ||
        x > p.maxX + 1e-9 ||
        latitude < p.minY - 1e-9 ||
        latitude > p.maxY + 1e-9
      )
        continue;
      const hit = ringContains(p.rings[0], x, latitude);
      if (
        hit === 2 ||
        (hit === 1 &&
          !p.rings.slice(1).some((r) => ringContains(r, x, latitude) === 1))
      )
        zones.add(p.zone);
    }
  }
  return [...zones].sort();
}
const points = [];
for (let latitude = -85; latitude <= 85; latitude += 10)
  for (let longitude = -175; longitude <= 175; longitude += 10)
    points.push({ latitude, longitude, kind: "global-grid" });
for (const longitude of [-180, 180])
  for (const latitude of [-90, -85, -45, 0, 45, 65, 85, 90])
    points.push({ latitude, longitude, kind: "antimeridian-pole" });
const rows = (await readFile(join(input, "cities.txt"), "utf8"))
  .trimEnd()
  .split(/\r?\n/u);
for (let i = 0; i < rows.length; i += 701) {
  const f = rows[i].split("\t");
  points.push({
    latitude: Number(f[4]),
    longitude: Number(f[5]),
    kind: "source-city",
    sourceZone: f[17],
  });
}
// Include one known exact vertex from every 31st polygon, away from the exact poles.
for (let i = 0; i < polygons.length; i += 31) {
  const [longitude, latitude] = polygons[i].rings[0][0];
  if (Math.abs(latitude) !== 90)
    points.push({ latitude, longitude, kind: "source-vertex" });
}
const counts = {
  resolved: 0,
  uncovered: 0,
  ambiguous: 0,
  sourceCityMatched: 0,
  sourceCityDifferent: 0,
};
const differences = [];
let maxMs = 0;
let peakRss = process.memoryUsage().rss;
for (const p of points) {
  const start = performance.now();
  const coordinates = { latitude: p.latitude, longitude: p.longitude };
  const actual = (await boundary.indexFor(coordinates)).lookup(coordinates);
  assert.deepEqual(actual, reference(coordinates), JSON.stringify(p));
  if (actual.length === 1) counts.resolved++;
  else if (!actual.length) counts.uncovered++;
  else counts.ambiguous++;
  if (p.sourceZone) {
    const expected = new CivilTimeZone(p.sourceZone).timeZone;
    if (actual.includes(expected)) counts.sourceCityMatched++;
    else {
      counts.sourceCityDifferent++;
      if (differences.length < 15)
        differences.push({
          coordinates,
          sourceZone: expected,
          boundaries: actual,
        });
    }
  }
  maxMs = Math.max(maxMs, performance.now() - start);
  peakRss = Math.max(peakRss, process.memoryUsage().rss);
}
console.log(
  JSON.stringify(
    {
      scope:
        "all polygon shards lossless; deterministic independent raw-geometry sample; not a certification of upstream border accuracy",
      polygonCount: polygons.length,
      vertices,
      zones: zoneMap.size,
      points: points.length,
      counts,
      differences,
      maxMs,
      peakRss,
      tzdb: process.versions.tz,
      icu: process.versions.icu,
      node: process.version,
    },
    null,
    2,
  ),
);
