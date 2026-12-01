import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { buildBoundaryIndex, resolveLocation } = require(
  resolve(process.argv[2] ?? "/tmp/salahaxis-phase4") +
    "/engines/geography/index.js",
);
// Artificial rectangles only: these are not actual timezone boundaries.
const rect = (w, s, e, n) => [
  [w, s],
  [e, s],
  [e, n],
  [w, n],
  [w, s],
];
const feature = (tzid, type, coordinates) => ({
  type: "Feature",
  properties: { tzid },
  geometry: { type, coordinates },
});
const data = {
  type: "FeatureCollection",
  features: [
    feature("Asia/Karachi", "Polygon", [rect(0, 0, 10, 10), rect(2, 2, 4, 4)]),
    feature("Asia/Kolkata", "Polygon", [rect(10, 0, 20, 10)]),
    feature("Pacific/Kiritimati", "MultiPolygon", [
      [rect(175, -5, 180, 5)],
      [rect(-180, -5, -175, 5)],
    ]),
    feature("Europe/London", "Polygon", [rect(7, 7, 13, 13)]),
  ],
};
function pack(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  return {
    bytes,
    manifest: {
      version: "synthetic-test-only",
      source: "synthetic geometry",
      license: "original test fixture",
      sha256: createHash("sha256").update(bytes).digest("hex"),
    },
  };
}
const { manifest, bytes } = pack(data);
const index = await buildBoundaryIndex(manifest, bytes);
const lookup = (longitude, latitude) => index.lookup({ longitude, latitude });
let checks = 0;
function eq(a, b, label) {
  assert.deepEqual(a, b, label);
  checks++;
}
async function reject(fn, label) {
  await assert.rejects(fn, label);
  checks++;
}
eq(lookup(1, 1), ["Asia/Karachi"], "interior");
eq(lookup(3, 3), [], "polygon hole");
eq(lookup(2, 3), ["Asia/Karachi"], "hole boundary");
eq(
  lookup(10, 5),
  ["Asia/Karachi", "Asia/Calcutta"]
    .map(
      (x) =>
        new Intl.DateTimeFormat("en", { timeZone: x }).resolvedOptions()
          .timeZone,
    )
    .sort(),
  "shared boundary",
);
eq(lookup(8, 8), ["Asia/Karachi", "Europe/London"], "overlap");
eq(lookup(177, 0), ["Pacific/Kiritimati"], "east dateline");
eq(lookup(-177, 0), ["Pacific/Kiritimati"], "west dateline");
eq(lookup(180, 0), ["Pacific/Kiritimati"], "positive antimeridian");
eq(lookup(-180, 0), ["Pacific/Kiritimati"], "negative antimeridian");
eq(lookup(45, 45), [], "uncovered point");
eq(lookup(0, 90), [], "pole explicit choice");
eq(lookup(0, -90), [], "south pole explicit choice");
eq(
  resolveLocation({ coordinates: { longitude: 1, latitude: 1 } }, index)
    .provenance.sha256,
  manifest.sha256,
  "dataset checksum provenance",
);
eq(
  resolveLocation({ coordinates: { longitude: 10, latitude: 5 } }, index)
    .reason,
  "timezone-ambiguous",
  "no guessed border",
);
await reject(
  () => buildBoundaryIndex({ ...manifest, sha256: "0".repeat(64) }, bytes),
  "checksum",
);
await reject(
  () => buildBoundaryIndex({ ...manifest, sha256: "bad" }, bytes),
  "invalid manifest",
);
for (const geometry of [
  { type: "Point", coordinates: [0, 0] },
  {
    type: "Polygon",
    coordinates: [
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    ],
  },
  { type: "Polygon", coordinates: [rect(-179, -1, 179, 1)] },
  { type: "Polygon", coordinates: [rect(0, 0, 0, 1)] },
  { type: "Polygon", coordinates: [rect(0, 0, 5, 5), rect(6, 6, 7, 7)] },
]) {
  const invalid = pack({
    type: "FeatureCollection",
    features: [{ ...data.features[0], geometry }],
  });
  await reject(
    () => buildBoundaryIndex(invalid.manifest, invalid.bytes),
    "malformed geometry",
  );
}
const invalidZone = pack({
  type: "FeatureCollection",
  features: [feature("Fake/Zone", "Polygon", [rect(0, 0, 1, 1)])],
});
await reject(
  () => buildBoundaryIndex(invalidZone.manifest, invalidZone.bytes),
  "invalid timezone identifier",
);
// Synthetic polar closure reproduces the upstream McMurdo edge topology.
const polar = pack({
  type: "FeatureCollection",
  features: [
    feature("Antarctica/McMurdo", "Polygon", [
      [
        [-180, -90],
        [-180, -80],
        [0, -80],
        [180, -80],
        [180, -90],
        [-180, -90],
      ],
    ]),
  ],
});
const polarIndex = await buildBoundaryIndex(polar.manifest, polar.bytes);
const polarZone = new Intl.DateTimeFormat("en", {
  timeZone: "Antarctica/McMurdo",
}).resolvedOptions().timeZone;
for (const longitude of [-180, -90, 0, 90, 180])
  eq(
    polarIndex.lookup({ latitude: -85, longitude }),
    [polarZone],
    "polar closure interior",
  );
eq(
  polarIndex.lookup({ latitude: -90, longitude: 0 }),
  [],
  "exact pole requires explicit timezone",
);
eq(
  polarIndex.lookup({ latitude: -79, longitude: 0 }),
  [],
  "outside polar closure",
);
let gridCases = 0;
for (let x = -1; x <= 21; x += 0.25)
  for (let y = -1; y <= 14; y += 0.25) {
    const expected = [];
    if (
      x >= 0 &&
      x <= 10 &&
      y >= 0 &&
      y <= 10 &&
      !(x > 2 && x < 4 && y > 2 && y < 4)
    )
      expected.push("Asia/Karachi");
    if (x >= 10 && x <= 20 && y >= 0 && y <= 10)
      expected.push(
        new Intl.DateTimeFormat("en", {
          timeZone: "Asia/Kolkata",
        }).resolvedOptions().timeZone,
      );
    if (x >= 7 && x <= 13 && y >= 7 && y <= 13) expected.push("Europe/London");
    eq(
      lookup(x, y),
      expected.sort(),
      "independent rectangular fixture geometry",
    );
    gridCases++;
  }
const report = {
  checks,
  gridCases,
  data: "synthetic-only; no real-world accuracy claim",
};
console.log(JSON.stringify(report, null, 2));
if (process.argv[3])
  writeFileSync(process.argv[3], JSON.stringify(report, null, 2) + "\n");
