import { describe, expect, it } from "vitest";
import {
  calculatePrayerDay,
  FIELDS,
  METHOD_IDS,
  TUNE_ORDER,
  type Event,
  type Options,
} from "../../src/engines/prayer";
const date = { year: 2026, month: 3, day: 20 };
const point = { latitude: 33.6844, longitude: 73.0479 };
const ms = (e: Event): number => {
  if (e.status !== "calculated") throw new Error(e.reason);
  return e.epochMs;
};
const run = (options: Options) =>
  calculatePrayerDay(date, point, { ...options, rounding: "none" });
describe("independent prayer engine candidate", () => {
  it("evaluates all methods and fields", () => {
    expect(METHOD_IDS).toHaveLength(24);
    for (const method of METHOD_IDS) {
      const r = run({
        method,
        ...(method === 99 ? { custom: { fajr: 18, isha: { angle: 17 } } } : {}),
      });
      expect(Object.keys(r.timings)).toEqual(FIELDS);
      for (const field of FIELDS)
        expect(Number.isFinite(ms(r.raw[field]))).toBe(true);
    }
  });
  it("handles Hanafi Asr and Imsak", () => {
    const a = run({ method: 1, school: 0 });
    const b = run({ method: 1, school: 1 });
    expect(ms(b.raw.Asr)).toBeGreaterThan(ms(a.raw.Asr));
    expect(ms(a.raw.Fajr) - ms(a.raw.Imsak)).toBe(600_000);
  });
  it("keeps all offsets independent", () => {
    const base = run({ method: 1 });
    for (const tuneField of TUNE_ORDER) {
      const r = run({ method: 1, tune: { [tuneField]: 7 } });
      for (const f of FIELDS)
        expect(ms(r.timings[f]) - ms(base.timings[f])).toBe(
          f === tuneField ? 420_000 : 0,
        );
    }
  });
  it("handles Ramadan and regional Maghrib rules", () => {
    for (const ramadan of [false, true]) {
      const a = run({ method: 4, ramadan });
      expect(ms(a.raw.Isha) - ms(a.raw.Maghrib)).toBe(
        (ramadan ? 120 : 90) * 60_000,
      );
    }
    for (const [method, delay] of [
      [22, 3],
      [23, 5],
    ] as const) {
      const a = run({ method });
      expect(ms(a.raw.Maghrib) - ms(a.raw.Sunset)).toBe(delay * 60_000);
    }
  });
  it("represents unavailable polar events", () => {
    const a = calculatePrayerDay(
      { year: 2026, month: 6, day: 21 },
      { latitude: 69.65, longitude: 18.96 },
      { method: 1 },
    );
    for (const f of ["Sunrise", "Sunset", "Fajr"] as const)
      expect(a.raw[f].status).toBe("unavailable");
  });
  it("uses following dawn for night divisions", () => {
    const a = run({ method: 1, midnight: 1 });
    const b = calculatePrayerDay({ ...date, day: 21 }, point, {
      method: 1,
      rounding: "none",
    });
    const length = ms(b.raw.Fajr) - ms(a.raw.Sunset);
    expect(
      Math.abs(ms(a.raw.Midnight) - ms(a.raw.Sunset) - length / 2),
    ).toBeLessThanOrEqual(1);
    expect(
      Math.abs(ms(a.raw.Lastthird) - ms(a.raw.Sunset) - (2 * length) / 3),
    ).toBeLessThanOrEqual(1);
  });
  it("rejects invalid configurations", () => {
    expect(() => run({ method: 6 })).toThrow();
    expect(() => run({ method: 99 })).toThrow();
  });
  it("checks all methods across 3840 date/location/school combinations", () => {
    const locations = [
      [33.6844, 73.0479],
      [24.86, 67.01],
      [21.42, 39.83],
      [43.65, -79.38],
      [51.5, -0.12],
      [1.35, 103.82],
      [-33.87, 151.21],
      [-36.85, 174.76],
      [69.65, 18.96],
      [64.15, -21.94],
      [27.72, 85.32],
      [-13.83, -171.75],
      [90, 0],
      [-90, 0],
      [0, 180],
      [0, -180],
    ] as const;
    const dates = [
      { year: 2024, month: 2, day: 29 },
      ...[3, 6, 9, 12].map((month) => ({ year: 2026, month, day: 21 })),
    ];
    let count = 0;
    for (const [latitude, longitude] of locations)
      for (const day of dates)
        for (const method of METHOD_IDS)
          for (const school of [0, 1] as const) {
            const r = calculatePrayerDay(
              day,
              { latitude, longitude },
              {
                method,
                school,
                ...(method === 99
                  ? {
                      custom: {
                        fajr: 17.3,
                        isha: { angle: 15.5 },
                        maghrib: { minutes: 2 },
                      },
                    }
                  : {}),
                rounding: "none",
              },
            );
            count++;
            for (const f of FIELDS) {
              const e = r.raw[f];
              if (e.status === "calculated")
                expect(Number.isFinite(e.epochMs)).toBe(true);
              else expect(e.reason.length).toBeGreaterThan(0);
            }
          }
    expect(count).toBe(3840);
  }, 30000);
});
