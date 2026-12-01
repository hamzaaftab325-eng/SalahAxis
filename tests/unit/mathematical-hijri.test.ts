import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  gregorianToMathematicalHijri,
  mathematicalHijriToGregorian,
  mathematicalHijriCoverage,
  mathematicalHijriMonthLength,
  isMathematicalHijriLeapYear,
} from "../../src/engines/calendar/mathematical";
import type { CalendarResult } from "../../src/domain/calendar";

function calculated(result: CalendarResult) {
  if (result.status !== "calculated")
    throw new Error("Expected a calculated result");
  expect(result.method).toBe("MATHEMATICAL");
  return result.date;
}

describe("mathematical Hijri calendar", () => {
  it("uses the eleven type-II leap years and 10,631-day cycle", () => {
    const years = Array.from({ length: 30 }, (_, i) => i + 1);
    expect(years.filter(isMathematicalHijriLeapYear)).toEqual([
      2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29,
    ]);
    let days = 0;
    for (const year of years)
      for (let month = 1; month <= 12; month++)
        days += mathematicalHijriMonthLength(year, month);
    expect(days).toBe(10631);
  });

  it("matches fixed civil-tabular reference dates", () => {
    for (const [gregorian, hijri] of [
      [
        { year: 2024, month: 3, day: 11 },
        { year: 1445, month: 9, day: 1 },
      ],
      [
        { year: 2024, month: 4, day: 10 },
        { year: 1445, month: 10, day: 1 },
      ],
      [
        { year: 2025, month: 3, day: 1 },
        { year: 1446, month: 9, day: 1 },
      ],
    ] as const) {
      expect(calculated(gregorianToMathematicalHijri(gregorian))).toEqual(
        hijri,
      );
      expect(calculated(mathematicalHijriToGregorian(hijri))).toEqual(
        gregorian,
      );
    }
  });

  it("rejects malformed dates and explicitly bounds conversion coverage", () => {
    for (const date of [
      { year: 2025, month: 2, day: 29 },
      { year: 1900, month: 2, day: 29 },
      { year: 2024, month: 13, day: 1 },
      { year: 2024, month: 1, day: 0 },
      { year: NaN, month: 1, day: 1 },
      { year: 2024.5, month: 1, day: 1 },
    ])
      expect(() => gregorianToMathematicalHijri(date)).toThrow(RangeError);
    expect(() =>
      mathematicalHijriToGregorian({ year: 1446, month: 12, day: 30 }),
    ).toThrow(RangeError);
    expect(() =>
      mathematicalHijriToGregorian({ year: 1445, month: 2, day: 30 }),
    ).toThrow(RangeError);
    expect(
      gregorianToMathematicalHijri({ year: 1799, month: 12, day: 31 }),
    ).toEqual({
      status: "unavailable",
      reason: "unsupported-range",
    });
    expect(mathematicalHijriToGregorian({ year: 1, month: 1, day: 1 })).toEqual(
      {
        status: "unavailable",
        reason: "unsupported-range",
      },
    );
    expect(
      calculated(
        mathematicalHijriToGregorian(mathematicalHijriCoverage.hijriStart),
      ),
    ).toEqual(mathematicalHijriCoverage.gregorianStart);
    expect(
      calculated(
        mathematicalHijriToGregorian(mathematicalHijriCoverage.hijriEnd),
      ),
    ).toEqual(mathematicalHijriCoverage.gregorianEnd);
  });

  it("round trips deterministic sampled Gregorian days", () => {
    fc.assert(
      fc.property(
        fc.integer({
          min: Date.UTC(1800, 0, 1) / 86400000,
          max: Date.UTC(2100, 11, 31) / 86400000,
        }),
        (day) => {
          const instant = new Date(day * 86400000);
          const gregorian = {
            year: instant.getUTCFullYear(),
            month: instant.getUTCMonth() + 1,
            day: instant.getUTCDate(),
          };
          const hijri = calculated(gregorianToMathematicalHijri(gregorian));
          expect(calculated(mathematicalHijriToGregorian(hijri))).toEqual(
            gregorian,
          );
        },
      ),
      { seed: 20261201, numRuns: 3000 },
    );
  });
});
