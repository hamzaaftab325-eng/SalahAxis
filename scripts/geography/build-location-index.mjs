// Build a browser-only location index from the already staged, pinned city release.
// Never scan the city shards per keystroke or request an external geocoder.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

const source = "generated/geography/cities";
const output = "public/location-index";
const rootHash =
  "e00d461e39b8f8cfbc64c115731b35c0fae8bb7ab3a4dd91bb65a8e259739686";
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const manifestBytes = await readFile(join(source, "manifest.json"));
assert.equal(hash(manifestBytes), rootHash);
const manifest = JSON.parse(manifestBytes);
assert.equal(manifest.kind, "cities");
assert.equal(manifest.source.license, "CC-BY-4.0");
const byId = new Map();
for (const [shard, meta] of Object.entries(manifest.shards).sort(([a], [b]) =>
  a.localeCompare(b),
)) {
  assert.match(shard, /^[a-f0-9]{2}$/);
  const bytes = gunzipSync(await readFile(join(source, shard + ".json.gz")), {
    maxOutputLength: 64 * 1024 * 1024,
  });
  assert.equal(bytes.length, meta.bytes);
  assert.equal(hash(bytes), meta.sha256);
  for (const row of JSON.parse(bytes)) {
    const {
      id,
      name,
      ascii,
      country,
      admin1,
      latitude,
      longitude,
      population,
    } = row;
    assert.ok(
      Number.isSafeInteger(id) &&
        id > 0 &&
        typeof name === "string" &&
        name.trim() &&
        typeof ascii === "string",
    );
    assert.match(country, /^[A-Z]{2}$/);
    assert.ok(
      typeof admin1 === "string" &&
        Number.isFinite(latitude) &&
        Math.abs(latitude) <= 90 &&
        Number.isFinite(longitude) &&
        Math.abs(longitude) <= 180 &&
        Number.isSafeInteger(population) &&
        population >= 0,
    );
    const value = {
      id,
      name,
      ascii,
      country,
      admin1,
      latitude,
      longitude,
      population,
    };
    const previous = byId.get(id);
    if (previous) assert.deepEqual(value, previous);
    else byId.set(id, value);
  }
}
const byCountry = new Map();
for (const { country, ...city } of byId.values()) {
  const cities = byCountry.get(country) ?? [];
  cities.push(city);
  byCountry.set(country, cities);
}
assert.ok(byCountry.size > 150 && byId.size > 100000);
const names = new Intl.DisplayNames(["en"], { type: "region" });
const countries = [...byCountry.entries()]
  .map(([code, cities]) => ({
    code,
    name: names.of(code) ?? code,
    count: cities.length,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
let totalBytes = 0;
for (const { code } of countries) {
  const cities = byCountry
    .get(code)
    .sort((a, b) => b.population - a.population || a.id - b.id);
  const json =
    JSON.stringify(
      cities.map(({ id, name, ascii, admin1, latitude, longitude }) => ({
        id,
        name,
        ascii,
        admin1,
        latitude,
        longitude,
      })),
    ) + "\n";
  const bytes = Buffer.byteLength(json);
  assert.ok(bytes <= 8 * 1024 * 1024, "Country index exceeds 8 MiB");
  totalBytes += bytes;
  await writeFile(join(output, code + ".json"), json);
}
assert.ok(totalBytes <= 48 * 1024 * 1024, "Total city index exceeds 48 MiB");
await writeFile(
  join(output, "countries.json"),
  JSON.stringify(
    { source: manifest.source, rootHash, cityCount: byId.size, countries },
    null,
    2,
  ) + "\n",
);
await writeFile(
  join(output, "NOTICE.txt"),
  "Derived country search index of the reviewed GeoNames city snapshot; GeoNames (https://www.geonames.org/), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Changes: grouped by country, deduplicated aliases, ordered by population, selected fields. See /data-notices and countries.json for provenance.\n",
);
console.log(
  JSON.stringify({
    status: "location-index-built",
    countries: countries.length,
    cities: byId.size,
    totalBytes,
    rootHash,
  }),
);
