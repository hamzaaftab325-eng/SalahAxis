import { describe, expect, it } from "vitest";
import { CalendarEngine } from "../../src/engines/calendar/table";
import { calculatePrayerDay } from "../../src/engines/prayer";
import {
  calendarQuery,
  hijriPeriod,
  ramadanForDate,
} from "../../src/server/prayer-calendar-policy";

const engine = new CalendarEngine();
const settings = { method: "MATHEMATICAL" } as const;

describe("Phase 07 calendar and Ramadan convention", () => {
  it("uses the following Hijri day for the sunset convention", () => {
    const start = engine.toGregorian(
      { year: 1445, month: 9, day: 1 },
      settings,
    );
    const end = engine.toGregorian({ year: 1445, month: 10, day: 1 }, settings);
    if (start.status !== "calculated" || end.status !== "calculated")
      throw new Error("Missing calendar dates");
    const dayBefore = (date: { year: number; month: number; day: number }) => {
      const d = new Date(Date.UTC(date.year, date.month - 1, date.day - 1));
      return {
        year: d.getUTCFullYear(),
        month: d.getUTCMonth() + 1,
        day: d.getUTCDate(),
      };
    };
    const firstEvening = dayBefore(start.date);
    const lastFastingDay = dayBefore(end.date);
    expect(
      ramadanForDate(engine, firstEvening, settings, "civil-day").ramadan,
    ).toBe(false);
    expect(
      ramadanForDate(engine, firstEvening, settings, "sunset-next-day").ramadan,
    ).toBe(true);
    expect(
      ramadanForDate(engine, lastFastingDay, settings, "civil-day").ramadan,
    ).toBe(true);
    expect(
      ramadanForDate(engine, lastFastingDay, settings, "sunset-next-day")
        .ramadan,
    ).toBe(false);
    const point = { latitude: 21.4225, longitude: 39.8262 };
    for (const ramadan of [false, true]) {
      const result = calculatePrayerDay(firstEvening, point, {
        method: 4,
        ramadan,
        rounding: "none",
      });
      if (
        result.raw.Isha.status !== "calculated" ||
        result.raw.Maghrib.status !== "calculated"
      )
        throw new Error("Missing evening events");
      expect(result.raw.Isha.epochMs - result.raw.Maghrib.epochMs).toBe(
        (ramadan ? 120 : 90) * 60_000,
      );
    }
  });
  it("bounds Hijri month and year periods", () => {
    const month = hijriPeriod(engine, ["1445", "9"], settings);
    expect(month.length).toBeGreaterThanOrEqual(29);
    expect(month.length).toBeLessThanOrEqual(30);
    expect(month[0]?.hijri).toMatchObject({
      date: { year: 1445, month: 9, day: 1 },
    });
    const year = hijriPeriod(engine, ["1445"], settings);
    expect([354, 355]).toContain(year.length);
    expect(() => hijriPeriod(engine, ["1445", "13"], settings)).toThrow();
  });
  it("rejects unsupported methods, policies and duplicates", () => {
    for (const query of [
      "calendarMethod=DIYANET",
      "ramadanPolicy=guess",
      "adjustment=3",
      "calendarMethod=UAQ&calendarMethod=MATHEMATICAL",
    ])
      expect(() => calendarQuery(new URLSearchParams(query))).toThrow();
  });
});
