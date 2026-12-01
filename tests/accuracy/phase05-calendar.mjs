import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
const require = createRequire(import.meta.url);
const root = resolve(process.argv[2]);
const {
  MonthTable,
  CalendarEngine,
  civilDayNumber,
  dateFromDay,
  formatCalendarDate,
} = require(join(root, "engines/calendar/table.js"));
const {
  gregorianCalendar,
  hijriCalendar,
  ramadanTimetable,
  localConfirmationEvidence,
} = require(join(root, "engines/calendar/schedules.js"));
const { PinnedCivilRules } = require(join(root, "engines/geography/index.js"));
const pin = JSON.parse(
  await readFile("docs/phase-05-uaq-release.json", "utf8"),
);
const bytes = await readFile("generated/calendar/uaq.json");
const table = await MonthTable.open(bytes, pin);
const engine = new CalendarEngine({ UAQ: table });
const settings = { method: "UAQ" };
const reference = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
  timeZone: "UTC",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
const start = civilDayNumber(table.coverage.gregorianStart),
  end = civilDayNumber(table.coverage.gregorianEnd);
let days = 0,
  adjustments = 0;
for (let day = start; day <= end; day++) {
  const gregorian = dateFromDay(day);
  const expected = Object.fromEntries(
    reference
      .formatToParts(new Date(day * 86400000))
      .filter((x) => ["year", "month", "day"].includes(x.type))
      .map((x) => [x.type, Number(x.value)]),
  );
  const f = engine.toHijri(gregorian, settings);
  assert.equal(f.status, "calculated");
  assert.deepEqual(f.date, expected);
  const r = engine.toGregorian(expected, settings);
  assert.equal(r.status, "calculated");
  assert.deepEqual(r.date, gregorian);
  for (const adjustment of [-2, -1, 1, 2]) {
    const opts = { ...settings, adjustment };
    const shifted = engine.toHijri(gregorian, opts);
    if (day + adjustment < start || day + adjustment > end) {
      assert.equal(shifted.status, "unavailable");
      continue;
    }
    assert.equal(shifted.status, "calculated");
    assert.deepEqual(engine.toGregorian(shifted.date, opts).date, gregorian);
    adjustments++;
  }
  days++;
}
for (const method of ["HJCoSA", "DIYANET"])
  assert.deepEqual(
    engine.toHijri({ year: 2026, month: 12, day: 1 }, { method }),
    { status: "unavailable", reason: "missing-source" },
  );
for (const day of [start - 1, end + 1])
  assert.equal(
    engine.toHijri(dateFromDay(day), settings).status,
    "unavailable",
  );
await assert.rejects(() =>
  MonthTable.open(bytes, { ...pin, sha256: "0".repeat(64) }),
);
const corrupt = Buffer.from(
  JSON.stringify([
    { year: 1448, month: 1, start: "2026-06-16", length: 29 },
    { year: 1448, month: 2, start: "2026-07-16", length: 30 },
  ]),
);
await assert.rejects(() =>
  MonthTable.open(corrupt, {
    ...pin,
    sha256: createHash("sha256").update(corrupt).digest("hex"),
  }),
);
assert.throws(() =>
  engine.toHijri({ year: 2026, month: 2, day: 30 }, settings),
);
assert.throws(() =>
  engine.toHijri(
    { year: 2026, month: 2, day: 1 },
    { ...settings, adjustment: 3 },
  ),
);
const sample = [
  [1445, 9, 1, "2024-03-11"],
  [1445, 10, 1, "2024-04-10"],
  [1447, 9, 1, "2026-02-18"],
  [1448, 1, 1, "2026-06-16"],
  [1448, 9, 1, "2027-02-08"],
  [1448, 10, 1, "2027-03-09"],
  [1448, 12, 10, "2027-05-16"],
];
for (const [year, month, day, expected] of sample)
  assert.equal(
    formatCalendarDate(engine.toGregorian({ year, month, day }, settings).date),
    expected,
  );
for (const invalidDay of [NaN, Infinity, start + 0.5])
  assert.throws(() => table.toHijri(invalidDay), RangeError);
const finalMonth = hijriCalendar(engine, 1600, 12, settings);
assert.equal(finalMonth.status, "calculated");
assert.equal(finalMonth.rows.length, 30);
assert.deepEqual(finalMonth.rows.at(-1).gregorian, table.coverage.gregorianEnd);
assert.equal(
  hijriCalendar(engine, 1600, 12, { ...settings, adjustment: -1 }).status,
  "unavailable",
);
let calendarDays = 0;
for (const method of ["MATHEMATICAL", "UAQ"]) {
  const opts = { method };
  for (const year of [2024, 2026, 2027]) {
    const result = gregorianCalendar(engine, year, undefined, opts);
    assert.equal(result.status, "calculated");
    assert.equal(result.rows.length, year === 2024 ? 366 : 365);
    calendarDays += result.rows.length;
  }
  const year = hijriCalendar(engine, 1448, undefined, opts);
  assert.equal(year.status, "calculated");
  assert.ok(year.rows.length >= 354 && year.rows.length <= 355);
  calendarDays += year.rows.length;
}
const rulePin = JSON.parse(
  await readFile("docs/phase-04-rule-release.json", "utf8"),
);
const rules = await PinnedCivilRules.open(
  await readFile("generated/geography/civil-rules.json"),
  rulePin.sha256,
);
let ramadanDays = 0;
const examples = [];
for (const [city, coordinates, timeZone] of [
  ["Karachi", { latitude: 24.86, longitude: 67.01 }, "Asia/Karachi"],
  ["Toronto", { latitude: 43.65, longitude: -79.38 }, "America/Toronto"],
  ["Tromso", { latitude: 69.65, longitude: 18.96 }, "Europe/Oslo"],
]) {
  for (const method of ["MATHEMATICAL", "UAQ"]) {
    const r = ramadanTimetable(
      engine,
      1448,
      { method },
      { coordinates, timeZone },
      { method: 4 },
      rules,
    );
    assert.equal(r.status, "predicted");
    assert.ok(r.rows.length === 29 || r.rows.length === 30);
    assert.equal(r.authorityConfirmed, false);
    for (const row of r.rows) {
      assert.equal(row.hijri.date.month, 9);
      assert.equal(row.status, "calculated");
      assert.equal(row.schedule.timeZoneRuleVersion, "2026f");
      assert.deepEqual(row.fastingStarts, row.schedule.timings.Fajr);
      assert.deepEqual(row.iftar, row.schedule.timings.Maghrib);
      if (
        row.schedule.raw.Isha.status === "calculated" &&
        row.schedule.raw.Maghrib.status === "calculated"
      )
        assert.equal(
          row.schedule.raw.Isha.epochMs - row.schedule.raw.Maghrib.epochMs,
          120 * 60000,
        );
      ramadanDays++;
    }
    examples.push({
      city,
      method,
      days: r.rows.length,
      firstDate: r.rows[0].gregorian,
      firstFajr: r.rows[0].fastingStarts,
      firstMaghrib: r.rows[0].iftar,
      status: r.status,
    });
  }
}
assert.equal(
  localConfirmationEvidence({
    status: "confirmed",
    date: { year: 1448, month: 9, day: 1 },
    locality: "",
    authority: "",
    sourceUrl: "https://example.org",
    announcedAt: "2027-02-01T00:00:00Z",
  }),
  false,
);
const report = {
  days,
  forwardMatches: days,
  reverseMatches: days,
  adjustmentRoundTrips: adjustments,
  externalPublishedSamples: sample.length,
  calendarDays,
  ramadanDays,
  examples,
  blockedMethods: ["HJCoSA", "DIYANET"],
  scope:
    "same-source ICU reference plus limited published Utrecht samples; no religious authority approval",
};
console.log(JSON.stringify(report, null, 2));
await writeFile(process.argv[3], JSON.stringify(report, null, 2) + "\n");
