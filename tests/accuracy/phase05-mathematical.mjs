import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve, join } from "node:path";
import { writeFile } from "node:fs/promises";

const require = createRequire(import.meta.url);
const {
  gregorianToMathematicalHijri,
  mathematicalHijriToGregorian,
  mathematicalHijriMonthLength,
  mathematicalHijriCoverage,
  isMathematicalHijriLeapYear,
} = require(join(resolve(process.argv[2]), "engines/calendar/mathematical.js"));
const reference = new Intl.DateTimeFormat("en-u-ca-islamic-civil-nu-latn", {
  timeZone: "UTC",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
assert.equal(reference.resolvedOptions().calendar, "islamic-civil");
const dayMs = 86400000;
const start = Date.UTC(1800, 0, 1);
const end = Date.UTC(2100, 11, 31);
let days = 0;
let transitions = 0;
let leapTransitions = 0;
let previous;
for (let ms = start; ms <= end; ms += dayMs) {
  const date = new Date(ms);
  const gregorian = {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
  const expected = Object.fromEntries(
    reference
      .formatToParts(date)
      .filter(({ type }) => ["year", "month", "day"].includes(type))
      .map(({ type, value }) => [type, Number(value)]),
  );
  const forward = gregorianToMathematicalHijri(gregorian);
  assert.equal(forward.status, "calculated");
  assert.deepEqual(forward.date, expected, JSON.stringify(gregorian));
  const reverse = mathematicalHijriToGregorian(expected);
  assert.equal(reverse.status, "calculated");
  assert.deepEqual(reverse.date, gregorian);
  if (previous && expected.day === 1) {
    assert.equal(
      previous.day,
      mathematicalHijriMonthLength(previous.year, previous.month),
    );
    if (previous.month === 12) {
      assert.equal(expected.year, previous.year + 1);
      assert.equal(expected.month, 1);
      assert.equal(
        previous.day === 30,
        isMathematicalHijriLeapYear(previous.year),
      );
      if (previous.day === 30) leapTransitions++;
    } else {
      assert.equal(expected.year, previous.year);
      assert.equal(expected.month, previous.month + 1);
    }
    transitions++;
  }
  previous = expected;
  days++;
}
const report = {
  scope:
    "every supported Gregorian civil date; independent ICU islamic-civil reference, not moon-sighting validation",
  node: process.version,
  icu: process.versions.icu,
  coverage: mathematicalHijriCoverage,
  days,
  forwardReferenceMatches: days,
  reverseReferenceMatches: days,
  monthTransitions: transitions,
  leapYearTransitions: leapTransitions,
  mismatches: 0,
};
console.log(JSON.stringify(report, null, 2));
if (process.argv[3])
  await writeFile(process.argv[3], JSON.stringify(report, null, 2) + "\n");
