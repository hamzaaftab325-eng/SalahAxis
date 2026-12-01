import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const require = createRequire(import.meta.url);
const root = resolve(process.argv[2] ?? "/tmp/salahaxis-phase4");
const {
  CivilTimeZone,
  parseCivilDate,
  resolveLocation,
  calculateCivilPrayerDay,
} = require(root + "/engines/geography/index.js");
const { calculatePrayerDay, FIELDS } = require(
  root + "/engines/prayer/index.js",
);
const HOUR = 3_600_000;
let checks = 0;
function equal(actual, expected, label) {
  assert.deepEqual(actual, expected, label);
  checks++;
}
function truth(value, label) {
  assert.ok(value, label);
  checks++;
}
function rejects(fn, label) {
  assert.throws(fn, RangeError, label);
  checks++;
}
const dayCases = [
  ["America/New_York", "2024-03-10", 23],
  ["America/New_York", "2024-11-03", 25],
  ["Europe/London", "2024-03-31", 23],
  ["Europe/London", "2024-10-27", 25],
  ["Australia/Lord_Howe", "2024-10-06", 23.5],
  ["Australia/Lord_Howe", "2024-04-07", 24.5],
  ["Asia/Kathmandu", "1986-01-01", 23.75],
  ["Pacific/Kwajalein", "1969-09-30", 47],
  ["Pacific/Apia", "2011-12-30", 0],
  ["Pacific/Kiritimati", "2024-12-01", 24],
  ["Asia/Karachi", "2026-12-01", 24],
  ["Asia/Kolkata", "2024-02-29", 24],
  ["Africa/Casablanca", "2024-03-10", 25],
  ["Africa/Casablanca", "2024-04-14", 23],
  ["Antarctica/Troll", "2024-03-31", 22],
  ["Antarctica/Troll", "2024-10-27", 26],
];
for (const [id, date, hours] of dayCases) {
  const zone = new CivilTimeZone(id);
  const result = zone.civilDay(parseCivilDate(date));
  if (hours === 0)
    equal(
      result,
      { status: "unavailable", reason: "skipped-civil-date" },
      date,
    );
  else {
    equal(result.status, "available", date);
    equal(result.durationMs, hours * HOUR, date);
    for (const { start, end } of result.intervals) {
      for (const instant of [start, end - 1]) {
        const { year, month, day } = zone.localize(instant).wall;
        equal({ year, month, day }, parseCivilDate(date), id + " boundary");
      }
    }
  }
}
const ny = new CivilTimeZone("America/New_York");
const wall = (date, hour, minute) => ({
  ...parseCivilDate(date),
  hour,
  minute,
  second: 0,
  millisecond: 0,
});
equal(
  ny.resolveWallTime(wall("2024-03-10", 2, 30)).status,
  "unavailable",
  "gap",
);
const ambiguous = ny.resolveWallTime(wall("2024-11-03", 1, 30));
equal(ambiguous.status, "ambiguous", "fold");
equal(
  ambiguous.instants.map((x) => x.utc),
  ["2024-11-03T05:30:00.000Z", "2024-11-03T06:30:00.000Z"],
  "fold UTCs",
);
equal(
  new CivilTimeZone("Europe/Paris").localize(Date.UTC(1900, 0, 1))
    .offsetSeconds,
  561,
  "historical seconds",
);
for (const input of [
  "2023-02-29",
  "2024-04-31",
  "2024-2-01",
  "2101-01-01",
  "2024-00-01",
])
  rejects(() => parseCivilDate(input), input);
for (const id of ["", "+05:00", "Invalid/Zone", " UTC"])
  rejects(() => new CivilTimeZone(id), id);
const point = { latitude: 24.86, longitude: 67.01 };
equal(
  resolveLocation({ coordinates: point }).reason,
  "timezone-dataset-unavailable",
  "no guess",
);
equal(
  resolveLocation({ coordinates: point, timeZone: "Asia/Karachi" }).provenance
    .kind,
  "caller-supplied",
  "explicit",
);
rejects(
  () => resolveLocation({ coordinates: { latitude: Infinity, longitude: 0 } }),
  "invalid coords",
);
// Synthetic provider fixtures exercise the interface only; these are not geographic data.
const fixtureIndex = {
  version: "test-only",
  source: "synthetic",
  license: "test-only",
  lookup: () => ["Asia/Karachi", "Asia/Karachi"],
};
equal(
  resolveLocation({ coordinates: point }, fixtureIndex).provenance.kind,
  "offline-boundary-index",
  "provider provenance",
);
equal(
  resolveLocation({ coordinates: point }, { ...fixtureIndex, lookup: () => [] })
    .reason,
  "timezone-not-found",
  "no match",
);
equal(
  resolveLocation(
    { coordinates: point },
    { ...fixtureIndex, lookup: () => ["Asia/Karachi", "Asia/Kolkata"] },
  ).reason,
  "timezone-ambiguous",
  "border",
);
const cities = [
  ["Asia/Karachi", 24.86, 67.01],
  ["Asia/Riyadh", 21.42, 39.83],
  ["America/New_York", 40.71, -74.01],
  ["Europe/London", 51.51, -0.13],
  ["Pacific/Kiritimati", 1.87, -157.4],
  ["Pacific/Apia", -13.83, -171.75],
  ["Asia/Kathmandu", 27.72, 85.32],
  ["Australia/Lord_Howe", -31.55, 159.08],
  ["Arctic/Longyearbyen", 78.22, 15.65],
  ["Pacific/Auckland", -36.85, 174.76],
];
let schedules = 0,
  eventChecks = 0,
  unavailableEvents = 0;
const optionsCases = [
  { method: 1, school: 1, rounding: "none" },
  { method: 3, school: 0, rounding: "nearest" },
  { method: 4, ramadan: true, rounding: "up" },
  { method: 15, shafaq: "ahmer", rounding: "none" },
];
for (const [timeZone, latitude, longitude] of cities) {
  const coordinates = { latitude, longitude };
  for (const text of ["2024-03-10", "2024-06-21", "2026-12-01"]) {
    const date = parseCivilDate(text);
    for (const options of optionsCases) {
      const result = calculateCivilPrayerDay(
        date,
        { coordinates, timeZone },
        options,
      );
      equal(result.status, "calculated", timeZone + text);
      const native = calculatePrayerDay(result.solarDate, coordinates, options);
      equal(result.native, native, "native schedule unchanged");
      const zone = new CivilTimeZone(timeZone);
      const transitWall = zone.localize(result.transit).wall;
      equal(
        {
          year: transitWall.year,
          month: transitWall.month,
          day: transitWall.day,
        },
        date,
        "solar transit local date",
      );
      for (const variant of ["raw", "timings"])
        for (const field of FIELDS) {
          const event = result[variant][field],
            original = native[variant][field];
          if (original.status === "unavailable") {
            equal(event, original, field);
            unavailableEvents++;
          } else {
            equal(event.status, "calculated", field);
            equal(event.epochMs, original.epochMs, "unchanged UTC instant");
            equal(event.basis, original.basis, "unchanged basis");
            equal(
              event.local,
              zone.localize(event.epochMs),
              "event local representation",
            );
            const back = zone.resolveWallTime(event.local.wall);
            const matches =
              back.status === "unique"
                ? [back.instant]
                : back.status === "ambiguous"
                  ? back.instants
                  : [];
            truth(
              matches.some((x) => x.epochMs === event.epochMs),
              "event wall roundtrip",
            );
          }
          eventChecks++;
        }
      schedules++;
    }
  }
}
const kiritimati = calculateCivilPrayerDay(
  parseCivilDate("2026-12-01"),
  {
    coordinates: { latitude: 1.87, longitude: -157.4 },
    timeZone: "Pacific/Kiritimati",
  },
  { method: 3 },
);
equal(
  kiritimati.solarDate,
  parseCivilDate("2026-11-30"),
  "international date line",
);
equal(
  calculateCivilPrayerDay(
    parseCivilDate("2011-12-30"),
    {
      coordinates: { latitude: -13.83, longitude: -171.75 },
      timeZone: "Pacific/Apia",
    },
    { method: 3 },
  ).reason,
  "skipped-civil-date",
  "Apia",
);
equal(
  calculateCivilPrayerDay(
    parseCivilDate("1969-09-30"),
    {
      coordinates: { latitude: 8.72, longitude: 167.73 },
      timeZone: "Pacific/Kwajalein",
    },
    { method: 3 },
  ).reason,
  "multiple-local-solar-transits",
  "Kwajalein",
);
let independentReferenceCases = 0;
if (process.argv[3]) {
  const fixtures = JSON.parse(readFileSync(process.argv[3], "utf8"));
  for (const f of fixtures) {
    const local = new CivilTimeZone(f.zone).localize(f.epochMs);
    equal(
      local.wall,
      f.wall,
      "independent Python zoneinfo local time " + f.zone,
    );
    equal(
      local.offsetSeconds,
      f.offsetSeconds,
      "independent Python zoneinfo offset " + f.zone,
    );
    independentReferenceCases++;
  }
}
const report = {
  checks,
  dayCases: dayCases.length,
  schedules,
  eventChecks,
  unavailableEvents,
  independentReferenceCases,
  runtime: {
    node: process.version,
    icu: process.versions.icu,
    tzdb: process.versions.tz,
  },
};
console.log(JSON.stringify(report, null, 2));
if (process.argv[4])
  writeFileSync(process.argv[4], JSON.stringify(report, null, 2) + "\n");
