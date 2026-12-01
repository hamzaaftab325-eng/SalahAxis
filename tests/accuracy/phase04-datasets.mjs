import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { localReader } from "../../scripts/geography/read-local.mjs";
const require = createRequire(import.meta.url);
const compiled = resolve(process.argv[2] ?? "/tmp/phase4-option2-js");
const {
  openBoundaryDataset,
  openCityDataset,
  buildBoundaryIndex,
  calculateCivilPrayerDay,
  cityKey,
  resolveCityLocation,
} = require(join(compiled, "engines/geography/index.js"));
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const encode = (value) => Buffer.from(JSON.stringify(value));
const base = await mkdtemp(join(tmpdir(), "salahaxis-geo-"));
const input = join(base, "input"),
  output = join(base, "out"),
  output2 = join(base, "out2");
let checks = 0;
const eq = (actual, expected) => {
  assert.deepEqual(actual, expected);
  checks++;
};
const rejects = async (fn) => {
  await assert.rejects(fn);
  checks++;
};
try {
  await mkdir(input);
  const rect = (w, s, e, n) => [
    [w, s],
    [e, s],
    [e, n],
    [w, n],
    [w, s],
  ];
  const f = (tzid, coordinates, type = "Polygon") => ({
    type: "Feature",
    properties: { tzid },
    geometry: { type, coordinates },
  });
  // Synthetic fixtures are not evidence of real-world geographic coverage.
  const boundaries = encode({
    type: "FeatureCollection",
    features: [
      f("Asia/Karachi", [rect(0, 0, 10, 10), rect(2, 2, 4, 4)]),
      f("Asia/Kolkata", [rect(10, 0, 20, 10)]),
      f("Europe/London", [rect(8, 8, 12, 12)]),
      f(
        "Pacific/Kiritimati",
        [[rect(175, -5, 180, 5)], [rect(-180, -5, -175, 5)]],
        "MultiPolygon",
      ),
    ],
  });
  const row = (id, name, ascii, lat, lon, country, pop, zone) =>
    [
      id,
      name,
      ascii,
      "",
      lat,
      lon,
      "P",
      "PPL",
      country,
      "",
      "01",
      "",
      "",
      "",
      pop,
      "",
      "",
      zone,
      "2026-11-30",
    ].join("\t");
  const cities = Buffer.from(
    [
      row(1, "Springfield", "Springfield", 1, 1, "US", 100, "America/New_York"),
      row(2, "Springfield", "Springfield", 2, 2, "GB", 200, "Europe/London"),
      row(3, "Zürich", "Zurich", 47, 8, "CH", 300, "Europe/Zurich"),
      row(4, "Karachi", "Karachi", 24.86, 67.01, "PK", 400, "Asia/Karachi"),
      row(5, "J\u030c City", "J City", 1, 2, "CZ", 500, "Europe/Prague"),
    ].join("\n") + "\n",
  );
  const capture = Object.fromEntries(
    [
      ["boundaries", boundaries, "ODbL-1.0"],
      ["cities", cities, "CC-BY-4.0"],
    ].map(([k, b, license]) => [
      k,
      {
        version: "synthetic-test-only",
        source: "synthetic fixture",
        license,
        sourceSha256: sha(b),
        inputSha256: sha(b),
      },
    ]),
  );
  await writeFile(join(input, "boundaries.json"), boundaries);
  await writeFile(join(input, "cities.txt"), cities);
  await writeFile(join(input, "capture.json"), encode(capture));
  const pack = (dir) =>
    JSON.parse(
      execFileSync(
        process.execPath,
        [resolve("scripts/geography/pack.mjs"), compiled, input, dir],
        { encoding: "utf8" },
      ),
    );
  const report = pack(output),
    again = pack(output2);
  eq(report.manifestHashes, again.manifestHashes);
  eq(report.totalCompressed, again.totalCompressed);
  eq(report.polygonCount, 5);
  eq(report.cityCount, 5);
  eq(report.legacyNonIdempotentKeys, 1);
  for (const name of [
    "J\u030c",
    "H\u0331",
    "T\u0308",
    "W\u030a",
    "Y\u030a",
    "İ",
  ])
    eq(cityKey(cityKey(name)), cityKey(name));
  const local = localReader(output);
  let reads = [];
  const read = async (path) => {
    reads.push(path);
    return local(path);
  };
  const boundary = await openBoundaryDataset(
    read,
    report.manifestHashes.boundaries,
  );
  const full = await buildBoundaryIndex(
    { ...capture.boundaries, sha256: sha(boundaries) },
    boundaries,
  );
  for (let x = -1; x <= 21; x += 0.5)
    for (let y = -1; y <= 14; y += 0.5) {
      const p = { longitude: x, latitude: y };
      const index = await boundary.indexFor(p);
      eq(index.lookup(p), full.lookup(p));
    }
  for (const x of [-180, -177, 177, 180]) {
    const p = { longitude: x, latitude: 0 };
    eq((await boundary.indexFor(p)).lookup(p), ["Pacific/Kiritimati"]);
  }
  eq(
    (await boundary.resolve({ coordinates: { longitude: 10, latitude: 5 } }))
      .reason,
    "timezone-ambiguous",
  );
  eq(
    (await boundary.resolve({ coordinates: { longitude: 3, latitude: 3 } }))
      .reason,
    "timezone-not-found",
  );
  eq(
    (await boundary.resolve({ coordinates: { longitude: 1, latitude: 1 } }))
      .provenance.sha256,
    report.manifestHashes.boundaries,
  );
  const prayerPoint = { longitude: 1, latitude: 1 };
  const prayer = calculateCivilPrayerDay(
    { year: 2026, month: 12, day: 1 },
    { coordinates: prayerPoint },
    { method: 1 },
    await boundary.indexFor(prayerPoint),
  );
  eq(prayer.status, "calculated");
  reads = [];
  await boundary.resolve({
    coordinates: { longitude: 1, latitude: 1 },
    timeZone: "UTC",
  });
  eq(reads.length, 0);
  const city = await openCityDataset(read, report.manifestHashes.cities);
  const audit = await city.audit();
  eq(audit.cityCount, 5);
  eq(audit.aliasCount, 7);
  eq(
    (await city.search("ǰ City")).map((x) => x.id),
    [5],
  );
  eq(
    (await city.search("J\u030c City")).map((x) => x.id),
    [5],
  );
  eq(
    (await city.search("J City")).map((x) => x.id),
    [5],
  );
  reads = [];
  eq(
    (await city.search(" SPRINGFIELD ")).map((x) => x.id),
    [2, 1],
  );
  eq(reads.length, 1);
  eq(
    (await city.search("Springfield", "US")).map((x) => x.id),
    [1],
  );
  eq(
    (await city.search("Zurich")).map((x) => x.id),
    [3],
  );
  eq(
    (await city.search("Zürich")).map((x) => x.id),
    [3],
  );
  eq(await city.search("unknown"), []);
  const conflictingCity = (await city.search("Springfield", "US"))[0];
  eq(
    (await resolveCityLocation(conflictingCity, boundary)).reason,
    "timezone-source-disagreement",
  );
  eq(
    (
      await resolveCityLocation(
        { ...conflictingCity, timeZone: "Asia/Karachi" },
        boundary,
      )
    ).status,
    "resolved",
  );
  await rejects(() => city.search("Springfield", "us"));
  await rejects(() => openCityDataset(read, "0".repeat(64)));
  await rejects(() => local("../secret"));
  const corrupt = async (path) => {
    const bytes = await local(path);
    if (path.endsWith(".gz")) bytes[0] ^= 1;
    return bytes;
  };
  const broken = await openBoundaryDataset(
    corrupt,
    report.manifestHashes.boundaries,
  );
  await rejects(() => broken.indexFor(prayerPoint));
  const damaged = await openCityDataset(corrupt, report.manifestHashes.cities);
  await rejects(() => damaged.search("Karachi"));
  await rejects(() => damaged.audit());
  const index = await boundary.indexFor(prayerPoint);
  assert.throws(() => index.lookup({ longitude: 1, latitude: 2 }));
  checks++;
  await writeFile(join(input, "cities.txt"), Buffer.from("tampered"));
  assert.throws(() => pack(join(base, "bad")));
  checks++;
  const evidence = {
    checks,
    fixtureOnly: true,
    deterministic: true,
    fixturePolygonCount: report.polygonCount,
    fixtureCityCount: report.cityCount,
    fixtureBytes: report.totalCompressed,
    runtime: process.version,
  };
  console.log(JSON.stringify(evidence, null, 2));
  if (process.argv[3])
    await writeFile(process.argv[3], JSON.stringify(evidence, null, 2) + "\n");
} finally {
  await rm(base, { recursive: true, force: true });
}
