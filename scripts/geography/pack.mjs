// Original offline format. Do not publish until source and output hashes are reviewed.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { gzipSync } from "node:zlib";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const [compiled, input, output] = process.argv.slice(2);
if (!compiled || !input || !output)
  throw new Error("Usage: pack.mjs COMPILED_ROOT INPUT_DIR NEW_OUTPUT_DIR");
const {
  DATA_FORMAT,
  MAX_SHARD_BYTES,
  buildBoundaryIndex,
  cityKey,
  cityBucket,
  parseCity,
  CivilTimeZone,
} = require(join(resolve(compiled), "engines/geography/index.js"));
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const encode = (value) => Buffer.from(JSON.stringify(value) + "\n");
const capture = JSON.parse(await readFile(join(input, "capture.json"), "utf8"));
const data = {};
let totalCompressed = 0;
let maximumUncompressedShard = 0;
async function verified(kind, filename, license) {
  const source = capture[kind];
  const bytes = await readFile(join(input, filename));
  if (
    !source ||
    source.license !== license ||
    !source.version ||
    !source.source ||
    !/^[a-f0-9]{64}$/.test(source.sourceSha256) ||
    sha(bytes) !== source.inputSha256
  )
    throw new Error("Unverified source capture");
  const { version, source: url, license: l, sourceSha256 } = source;
  data[kind] = {
    source: { version, source: url, license: l, sourceSha256 },
    shards: {},
  };
  return bytes.toString("utf8");
}
await mkdir(output, { recursive: false });
for (const kind of ["boundaries", "cities"]) await mkdir(join(output, kind));
async function writeShard(kind, id, value) {
  const bytes = encode(value);
  if (bytes.length > MAX_SHARD_BYTES)
    throw new Error(`Shard exceeds memory budget: ${kind}/${id}`);
  const zipped = gzipSync(bytes, { level: 9 });
  await writeFile(join(output, kind, id + ".json.gz"), zipped, { flag: "wx" });
  data[kind].shards[id] = { bytes: bytes.length, sha256: sha(bytes) };
  totalCompressed += zipped.length;
  maximumUncompressedShard = Math.max(maximumUncompressedShard, bytes.length);
}
const boundaries = JSON.parse(
  await verified("boundaries", "boundaries.json", "ODbL-1.0"),
);
if (
  boundaries.type !== "FeatureCollection" ||
  !Array.isArray(boundaries.features) ||
  !boundaries.features.length
)
  throw new Error("Invalid source geometry");
const cells = {};
let polygonCount = 0;
const axis = (v, min, max) =>
  Math.max(0, Math.min(max, Math.floor((v + min) / 5)));
for (const feature of boundaries.features) {
  const geom = feature.geometry;
  const polygons =
    geom?.type === "Polygon"
      ? [geom.coordinates]
      : geom?.type === "MultiPolygon"
        ? geom.coordinates
        : null;
  if (!polygons?.length) throw new Error("Unsupported geometry");
  // One polygon per shard; keep original coordinates without simplification.
  for (const rings of polygons) {
    const id = String(++polygonCount).padStart(6, "0");
    if (id.length !== 6) throw new Error("Too many polygons");
    const part = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          properties: { tzid: feature.properties.tzid },
          geometry: { type: "Polygon", coordinates: rings },
        },
      ],
    };
    const bytes = encode(part);
    try {
      await buildBoundaryIndex(
        { ...data.boundaries.source, sha256: sha(bytes) },
        bytes,
      );
    } catch (error) {
      const edges = [];
      for (const [ringIndex, ring] of rings.entries()) {
        for (let i = 1; i < ring.length; i++) {
          if (Math.abs(ring[i][0] - ring[i - 1][0]) > 180 && edges.length < 8)
            edges.push({
              ringIndex,
              index: i,
              a: ring[i - 1],
              b: ring[i],
              vertices: ring.length,
            });
        }
      }
      console.error(
        "GEOGRAPHY_GEOMETRY_DIAGNOSTIC",
        JSON.stringify({
          zone: feature.properties.tzid,
          polygon: id,
          edges,
          ringCount: rings.length,
          reason: String(error),
        }),
      );
      throw error;
    }
    let west = 180,
      east = -180,
      south = 90,
      north = -90;
    for (const [x, y] of rings[0]) {
      west = Math.min(west, x);
      east = Math.max(east, x);
      south = Math.min(south, y);
      north = Math.max(north, y);
    }
    for (
      let x = axis(west - 1e-9, 180, 71);
      x <= axis(east + 1e-9, 180, 71);
      x++
    )
      for (
        let y = axis(south - 1e-9, 90, 35);
        y <= axis(north + 1e-9, 90, 35);
        y++
      )
        (cells[y * 72 + x] ??= []).push(id);
    await writeShard("boundaries", id, part);
  }
}
data.boundaries.cells = cells;
const cityText = await verified("cities", "cities.txt", "CC-BY-4.0");
const buckets = new Map(),
  ids = new Set(),
  zoneCache = new Map();
let legacyNonIdempotentKeys = 0;
const legacyExamples = [];
const legacyKey = (name) =>
  name.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
function canonicalZone(zone) {
  if (!zoneCache.has(zone))
    zoneCache.set(zone, new CivilTimeZone(zone).timeZone);
  return zoneCache.get(zone);
}
const number = (value) => {
  if (!value.trim() || !Number.isFinite(Number(value)))
    throw new Error("Invalid numeric city field");
  return Number(value);
};
for (const line of cityText.split(/\r?\n/u)) {
  if (!line) continue;
  const f = line.split("\t");
  if (f.length !== 19 || f[6] !== "P")
    throw new Error("Unexpected GeoNames record schema");
  const city = {
    id: number(f[0]),
    name: f[1],
    ascii: f[2],
    country: f[8],
    admin1: f[10],
    latitude: number(f[4]),
    longitude: number(f[5]),
    population: number(f[14]),
    timeZone: f[17],
  };
  if (
    !Number.isSafeInteger(city.id) ||
    city.id < 1 ||
    ids.has(city.id) ||
    !city.name.trim() ||
    !/^[A-Z]{2}$/.test(city.country) ||
    Math.abs(city.latitude) > 90 ||
    Math.abs(city.longitude) > 180 ||
    !Number.isSafeInteger(city.population) ||
    city.population < 0
  )
    throw new Error("Invalid or duplicate city");
  canonicalZone(city.timeZone);
  ids.add(city.id);
  for (const name of [city.name, city.ascii]) {
    const legacy = legacyKey(name);
    if (legacyKey(legacy) !== legacy) {
      legacyNonIdempotentKeys++;
      if (legacyExamples.length < 5)
        legacyExamples.push({ id: city.id, legacy, normalized: cityKey(name) });
    }
  }
  const keys = [
    ...new Set([city.name, city.ascii].map(cityKey).filter(Boolean)),
  ];
  if (!keys.length) throw new Error(`No city aliases: ${city.id}`);
  const perCity = new Map();
  for (const key of keys) {
    const id = cityBucket(key);
    if (!perCity.has(id)) perCity.set(id, []);
    perCity.get(id).push(key);
  }
  for (const [id, keys] of perCity) {
    if (!buckets.has(id)) buckets.set(id, []);
    const row = { ...city, keys };
    parseCity(row, canonicalZone);
    buckets.get(id).push(row);
  }
}
if (!ids.size) throw new Error("Empty city dataset");
for (const [id, rows] of [...buckets].sort(([a], [b]) => a.localeCompare(b)))
  await writeShard(
    "cities",
    id,
    rows.sort((a, b) => a.id - b.id),
  );
const manifestHashes = {};
for (const kind of ["boundaries", "cities"]) {
  const bytes = encode({ format: DATA_FORMAT, kind, ...data[kind] });
  if (bytes.length > MAX_SHARD_BYTES)
    throw new Error("Manifest exceeds memory budget");
  manifestHashes[kind] = sha(bytes);
  await writeFile(join(output, kind, "manifest.json"), bytes, { flag: "wx" });
  totalCompressed += bytes.length;
}
if (totalCompressed > 150 * 1024 * 1024)
  throw new Error("Geographic files exceed proposed 150 MiB disk budget");
const report = {
  manifestHashes,
  polygonCount,
  cityCount: ids.size,
  legacyNonIdempotentKeys,
  legacyExamples,
  totalCompressed,
  maximumUncompressedShard,
  runtime: process.versions,
  status: "candidate-not-approved",
};
await writeFile(
  join(output, "candidate-report.json"),
  JSON.stringify(report, null, 2) + "\n",
  { flag: "wx" },
);
console.log(JSON.stringify(report, null, 2));
