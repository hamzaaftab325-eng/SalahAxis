// Smoke checks for actual source captures. Not a worldwide accuracy certification.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";
import { performance } from "node:perf_hooks";
import { localReader } from "./read-local.mjs";
const require = createRequire(import.meta.url);
const [compiled, root] = process.argv.slice(2);
if (!compiled || !root)
  throw new Error("Usage: verify-real.mjs COMPILED_ROOT DATA_ROOT");
const { openBoundaryDataset, openCityDataset, CivilTimeZone } = require(
  join(resolve(compiled), "engines/geography/index.js"),
);
const report = JSON.parse(
  await readFile(join(root, "candidate-report.json"), "utf8"),
);
const read = localReader(root);
const boundary = await openBoundaryDataset(
  read,
  report.manifestHashes.boundaries,
);
const cities = await openCityDataset(read, report.manifestHashes.cities);
const cityAudit = await cities.audit();
assert.equal(cityAudit.cityCount, report.cityCount, "All packed city IDs");
// Interior reference coordinates, not border or address precision fixtures.
const samples = [
  ["Karachi", "PK", 24.86, 67.01, "Asia/Karachi"],
  ["London", "GB", 51.5074, -0.1278, "Europe/London"],
  ["New York City", "US", 40.7128, -74.006, "America/New_York"],
  ["Kathmandu", "NP", 27.7172, 85.324, "Asia/Kathmandu"],
  ["Tokyo", "JP", 35.6762, 139.6503, "Asia/Tokyo"],
  ["Sydney", "AU", -33.8688, 151.2093, "Australia/Sydney"],
  ["Nairobi", "KE", -1.2921, 36.8219, "Africa/Nairobi"],
  ["Honolulu", "US", 21.3069, -157.8583, "Pacific/Honolulu"],
  ["Auckland", "NZ", -36.8485, 174.7633, "Pacific/Auckland"],
  ["São Paulo", "BR", -23.5505, -46.6333, "America/Sao_Paulo"],
];
const results = [];
for (const [name, country, latitude, longitude, zone] of samples) {
  const start = performance.now();
  const result = await boundary.resolve({
    coordinates: { latitude, longitude },
  });
  assert.equal(result.status, "resolved", name);
  assert.equal(result.timeZone, new CivilTimeZone(zone).timeZone, name);
  const matches = await cities.search(name, country);
  assert.ok(matches.length, `Missing city ${name}`);
  results.push({
    name,
    zone: result.timeZone,
    cityMatches: matches.length,
    milliseconds: performance.now() - start,
    rssBytes: process.memoryUsage().rss,
  });
}
console.log(
  JSON.stringify(
    {
      scope: "interior city smoke tests, not full geographic validation",
      results,
      cityAudit,
      legacyNonIdempotentKeys: report.legacyNonIdempotentKeys,
      resourceBudget: report.totalCompressed,
    },
    null,
    2,
  ),
);
