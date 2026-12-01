import { describe, expect, it } from "vitest";
import { calculatePrayerDay, type Event } from "../../src/engines/prayer";

function instant(event: Event): number {
  if (event.status !== "calculated") throw new Error(event.reason);
  return event.epochMs;
}

describe("deterministic native prayer policies", () => {
  it("uses actual adjacent nights for each high-latitude fraction", () => {
    const point = { latitude: 60, longitude: 18 };
    const date = { year: 2026, month: 6, day: 21 };
    const prev = calculatePrayerDay({ ...date, day: 20 }, point, {
      method: 3,
    });
    const next = calculatePrayerDay({ ...date, day: 22 }, point, {
      method: 3,
    });
    for (const highLatitude of [1, 2, 3] as const) {
      const r = calculatePrayerDay(date, point, {
        method: 3,
        highLatitude,
        rounding: "none",
      });
      const rise = instant(r.raw.Sunrise);
      const set = instant(r.raw.Sunset);
      const before = rise - instant(prev.raw.Sunset);
      const after = instant(next.raw.Sunrise) - set;
      const dawn = highLatitude === 1 ? 0.5 : highLatitude === 2 ? 1 / 7 : 0.3;
      const dusk =
        highLatitude === 1 ? 0.5 : highLatitude === 2 ? 1 / 7 : 17 / 60;
      const dawnError = Math.abs(instant(r.raw.Fajr) - (rise - before * dawn));
      expect(dawnError).toBeLessThan(2);
      const duskError = Math.abs(instant(r.raw.Isha) - (set + after * dusk));
      expect(duskError).toBeLessThan(2);
    }
  });

  it("preserves raw values when rounding", () => {
    const date = { year: 2026, month: 3, day: 20 };
    const point = { latitude: 33, longitude: 73 };
    const options = { method: 1 };
    const raw = calculatePrayerDay(date, point, {
      ...options,
      rounding: "none",
    });
    const nearest = calculatePrayerDay(date, point, options);
    const up = calculatePrayerDay(date, point, { ...options, rounding: "up" });
    expect(raw.raw).toEqual(nearest.raw);
    expect(raw.raw).toEqual(up.raw);
    for (const field of ["Fajr", "Asr", "Isha", "Midnight"] as const) {
      const ms = instant(raw.raw[field]);
      expect(instant(nearest.timings[field])).toBe(
        Math.round(ms / 60_000) * 60_000,
      );
      expect(instant(up.timings[field])).toBe(Math.ceil(ms / 60_000) * 60_000);
    }
  });
});
