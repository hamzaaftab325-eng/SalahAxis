import { describe, expect, it } from "vitest";
import {
  adjacentDates,
  calendarDates,
  nextPrayer,
  parseAsOf,
} from "../../src/server/prayer-period";
import { calculateCivilPrayerDay } from "../../src/engines/geography";

describe("Phase 07 prayer periods", () => {
  it("bounds periods and handles leap years", () => {
    expect(calendarDates(["2024"])).toHaveLength(366);
    expect(calendarDates(["2026"])).toHaveLength(365);
    expect(calendarDates(["2024", "02"])).toHaveLength(29);
    expect(calendarDates(["2026", "12"]).at(-1)).toEqual({
      year: 2026,
      month: 12,
      day: 31,
    });
    for (const period of [[], ["2026", "13"], ["2100"], ["2026", "1", "2"]])
      expect(() => calendarDates(period)).toThrow();
  });
  it("validates the explicit UTC instant", () => {
    const params = new URLSearchParams("at=2026-12-01T12:00:00Z");
    expect(parseAsOf(params)).toBe(Date.UTC(2026, 11, 1, 12));
    expect(params.has("at")).toBe(false);
    expect(parseAsOf(new URLSearchParams(), 1234)).toBe(1234);
    for (const value of [
      "2026-02-30T12:00:00Z",
      "2026-12-01T24:00:00Z",
      "2026-12-01T12:00:00",
    ])
      expect(() => parseAsOf(new URLSearchParams({ at: value }))).toThrow();
  });
  it("selects the following Fajr after Isha and excludes exact equality", () => {
    const date = { year: 2026, month: 12, day: 1 };
    const schedules = adjacentDates(date).map((day) =>
      calculateCivilPrayerDay(
        day,
        {
          coordinates: { latitude: 24.86, longitude: 67.01 },
          timeZone: "Asia/Karachi",
        },
        { method: 1 },
      ),
    );
    const today = schedules[1]!;
    if (
      today.status !== "calculated" ||
      today.timings.Isha.status !== "calculated"
    )
      throw new Error("Missing Isha");
    const result = nextPrayer(schedules, today.timings.Isha.epochMs);
    expect(result).toMatchObject({
      status: "calculated",
      prayer: "Fajr",
      date: { year: 2026, month: 12, day: 2 },
    });
  });
});
