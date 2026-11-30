import { describe, expect, it } from "vitest";
import {
  altitudeCrossing,
  calculateSolarDay,
  dateToUtcMidnight,
  julianDay,
  normalizeDegrees,
  signedDegrees,
  solarAltitude,
  solarCoordinates,
  solarHourAngle,
  solarTransit,
  SUNRISE_ALTITUDE,
  type SolarEvent,
} from "../../src/engines/astronomy";

const point = { latitude: 33.6844, longitude: 73.0479 };
const date = { year: 2026, month: 3, day: 20 };

function instant(event: SolarEvent): number {
  if (event.status !== "calculated") throw new Error("Expected crossing");
  return event.epochMs;
}

describe("independent solar astronomy", () => {
  it("converts Julian dates and normalizes angles", () => {
    expect(julianDay(0)).toBe(2440587.5);
    expect(julianDay(Date.UTC(2000, 0, 1, 12))).toBe(2451545);
    expect(julianDay(Date.UTC(2000, 0, 1))).toBe(2451544.5);
    expect(normalizeDegrees(-1)).toBe(359);
    expect(normalizeDegrees(720)).toBe(0);
    expect(signedDegrees(359)).toBe(-1);
    expect(() => normalizeDegrees(NaN)).toThrow();
    expect(() => julianDay(Infinity)).toThrow();
  });

  it("validates Gregorian dates, coordinates and windows", () => {
    expect(dateToUtcMidnight({ year: 2000, month: 2, day: 29 })).toBe(
      Date.UTC(2000, 1, 29),
    );
    for (const invalid of [
      { year: 1900, month: 2, day: 29 },
      { year: 2026, month: 4, day: 31 },
      { year: 2026, month: 13, day: 1 },
      { year: 1799, month: 12, day: 31 },
      { year: 2101, month: 1, day: 1 },
    ]) {
      expect(() => dateToUtcMidnight(invalid)).toThrow();
    }
    expect(() => solarTransit(date, { latitude: 91, longitude: 0 })).toThrow();
    expect(() => solarAltitude(0, { latitude: 0, longitude: NaN })).toThrow();
    expect(() => altitudeCrossing(point, -18, 10, 0, "rising")).toThrow();
    expect(() => altitudeCrossing(point, 91, 0, 10, "rising")).toThrow();
    expect(() => solarCoordinates(0 / 0)).toThrow();
  });

  it("locates UTC transit and astronomical twilight", () => {
    const d = calculateSolarDay(date, point);
    expect(Math.abs(solarHourAngle(d.transit, point))).toBeLessThan(0.001);
    const dawn = instant(
      altitudeCrossing(point, -18, d.start, d.transit, "rising"),
    );
    expect(dawn).toBeLessThan(instant(d.sunrise));
    expect(Math.abs(solarAltitude(dawn, point) + 18)).toBeLessThan(0.001);
    const sun = solarCoordinates(d.transit);
    expect(Math.abs(sun.declination)).toBeLessThan(1);
    expect(sun.distanceAu).toBeGreaterThan(0.98);
    expect(sun.distanceAu).toBeLessThan(1.02);
  });

  it("matches USNO published solar events at minute resolution", () => {
    // FAA AIP ENR 6.2-2, New Orleans, May 29 2007, CDT (UTC-5).
    const p = { latitude: 30, longitude: -90.1 };
    const d = calculateSolarDay({ year: 2007, month: 5, day: 29 }, p);
    const dawn = instant(
      altitudeCrossing(p, -6, d.start, d.transit, "rising"),
    );
    const dusk = instant(
      altitudeCrossing(p, -6, d.transit, d.end, "setting"),
    );
    const actual = [
      dawn,
      instant(d.sunrise),
      d.transit,
      instant(d.sunset),
      dusk,
    ];
    const expected = [
      Date.UTC(2007, 4, 29, 10, 34),
      Date.UTC(2007, 4, 29, 11, 1),
      Date.UTC(2007, 4, 29, 17, 58),
      Date.UTC(2007, 4, 30, 0, 55),
      Date.UTC(2007, 4, 30, 1, 22),
    ];
    expect(actual.map((time) => Math.round(time / 60_000))).toEqual(
      expected.map((time) => time / 60_000),
    );
  });

  it("reports unavailable polar events rather than inventing times", () => {
    for (const month of [6, 12]) {
      const d = calculateSolarDay(
        { year: 2026, month, day: 21 },
        { latitude: 69.6492, longitude: 18.9553 },
      );
      expect(d.sunrise.status).toBe("unavailable");
      expect(d.sunset.status).toBe("unavailable");
    }
  });

  it("preserves event chronology and altitude across 1350 global cases", () => {
    for (const year of [1800, 1900, 2000, 2024, 2026, 2100]) {
      for (const [month, day] of [
        [1, 1],
        [3, 20],
        [6, 21],
        [9, 22],
        [12, 31],
      ] as const) {
        for (const latitude of [-90, -89, -66.5, -45, 0, 45, 66.5, 89, 90]) {
          for (const longitude of [-180, -90, 0, 90, 180]) {
            const p = { latitude, longitude };
            const d = calculateSolarDay({ year, month, day }, p);
            expect(Number.isFinite(d.transit)).toBe(true);
            expect(d.start).toBeLessThan(d.transit);
            expect(d.transit).toBeLessThan(d.end);
            for (const key of ["sunrise", "sunset"] as const) {
              const result = d[key];
              if (result.status === "calculated") {
                const lower = key === "sunrise" ? d.start : d.transit;
                const upper = key === "sunrise" ? d.transit : d.end;
                expect(result.epochMs).toBeGreaterThanOrEqual(lower - 1);
                expect(result.epochMs).toBeLessThanOrEqual(upper + 1);
                expect(
                  Math.abs(solarAltitude(result.epochMs, p) - SUNRISE_ALTITUDE),
                ).toBeLessThan(0.001);
              } else {
                expect(["no-crossing-in-window", "grazing-event"]).toContain(
                  result.reason,
                );
              }
            }
          }
        }
      }
    }
  });

  it("resolves narrow crossings near search boundaries and rejects tangencies", () => {
    for (const [latitude, month] of [
      [69, 12],
      [-69, 6],
      [66, 12],
      [-66, 6],
    ] as const) {
      for (const longitude of [-170, 0, 170]) {
        const p = { latitude, longitude };
        const noon = solarTransit({ year: 2026, month, day: 21 }, p);
        let lo = noon - 3_600_000;
        let hi = noon + 3_600_000;
        for (let i = 0; i < 50; i++) {
          const l = lo + (hi - lo) / 3;
          const r = hi - (hi - lo) / 3;
          if (solarAltitude(l, p) < solarAltitude(r, p)) lo = l;
          else hi = r;
        }
        const peak = (lo + hi) / 2;
        const alt = solarAltitude(peak, p);
        for (const [start, end] of [
          [peak - 120_000, peak + 3_600_000],
          [peak - 3_600_000, peak + 120_000],
        ] as const) {
          for (const dir of ["rising", "setting"] as const) {
            const crossing = instant(
              altitudeCrossing(p, alt - 0.00001, start, end, dir),
            );
            expect(crossing).toBeGreaterThanOrEqual(start);
            expect(crossing).toBeLessThanOrEqual(end);
            expect(
              Math.abs(solarAltitude(crossing, p) - (alt - 0.00001)),
            ).toBeLessThan(0.0000001);
            expect(
              altitudeCrossing(p, alt + 0.00001, start, end, dir).status,
            ).toBe("unavailable");
            expect(altitudeCrossing(p, alt, start, end, dir).status).toBe(
              "unavailable",
            );
          }
        }
      }
    }
  });
});
