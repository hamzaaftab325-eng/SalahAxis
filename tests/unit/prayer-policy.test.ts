import { describe, expect, it } from "vitest";
import { calculatePrayerDay } from "../../src/engines/prayer";
import { approximateReferenceAsr } from "../../src/engines/prayer/approximation";
import { calculateReferencePrayerDay } from "../../src/engines/prayer/reference";
import { seasonalPolarEstimate } from "../../src/engines/prayer/polar";
import {
  seasonalMinutes,
  referenceSeasonalMinutes,
} from "../../src/engines/prayer/seasonal";

describe("seasonal and polar calculation policies", () => {
  it("uses integer reference intervals without altering native precision", () => {
    const date = { year: 2020, month: 12, day: 24 };
    expect(referenceSeasonalMinutes(date, 25.2119894, "dawn")).toBe(88);
    expect(referenceSeasonalMinutes(date, 25.2119894, "general")).toBe(86);
    expect(referenceSeasonalMinutes(date, -25.2119894, "dawn")).toBe(
      Math.round(seasonalMinutes(date, -25.2119894, "dawn", "reference")),
    );
  });
  it("uses signed whole civil days for reference-only seasonal boundaries", () => {
    const date = { year: 2026, month: 12, day: 21 };
    expect(
      referenceSeasonalMinutes(date, 33.6844, "dawn", "Asia/Karachi"),
    ).toBe(92);
    expect(
      referenceSeasonalMinutes(date, -33.8688, "dawn", "Australia/Sydney"),
    ).toBe(104);
    expect(seasonalMinutes(date, -33.8688, "dawn")).toBeGreaterThan(104);
  });
  it("keeps seasonal intervals finite and positive through leap and normal years", () => {
    let cases = 0;
    for (const year of [2024, 2026]) {
      for (
        let day = Date.UTC(year, 0, 1);
        day < Date.UTC(year + 1, 0, 1);
        day += 86_400_000
      ) {
        const d = new Date(day);
        const date = { year, month: d.getUTCMonth() + 1, day: d.getUTCDate() };
        for (const latitude of [-60, -55, -33, 0, 33, 55, 60]) {
          for (const mode of ["dawn", "general", "ahmer", "abyad"] as const) {
            const value = seasonalMinutes(date, latitude, mode);
            expect(Number.isFinite(value)).toBe(true);
            expect(value).toBeGreaterThan(0);
            expect(value).toBeLessThan(180);
            cases++;
          }
        }
      }
    }
    expect(cases).toBe(20468);
  });
  it("keeps actual polar horizon events unavailable and labels estimates separately", () => {
    for (const latitude of [-89, -69.6492, 69.6492, 89]) {
      for (const month of [6, 12]) {
        const date = { year: 2026, month, day: 21 };
        const p = { latitude, longitude: 18.9553 };
        const r = seasonalPolarEstimate(date, p, { method: 15 });
        expect(r.local.raw.Sunrise.status).toBe("unavailable");
        expect(r.local.raw.Sunset.status).toBe("unavailable");
        expect(r.estimate?.status).toBe("estimated");
        expect(r.estimate?.referencePoint.latitude).toBe(
          Math.sign(latitude) * 60,
        );
        expect(r.estimate?.schedule.raw.Fajr.status).toBe("calculated");
        expect(r.estimate?.schedule.raw.Isha.status).toBe("calculated");
        expect(r.estimate?.notice).toContain("local masjid");
      }
    }
  });
  it("does not estimate ordinary dates or silently change other methods", () => {
    const date = { year: 2026, month: 3, day: 20 };
    const p = { latitude: 33.6844, longitude: 73.0479 };
    expect(seasonalPolarEstimate(date, p, { method: 15 }).estimate).toBeNull();
    expect(() => seasonalPolarEstimate(date, p, { method: 1 })).toThrow();
    expect(
      calculateReferencePrayerDay(date, p, { method: 15 }).warnings,
    ).toContain("provisional-reference-conventions");
  });
  it("preserves the native solver while testing an independent Asr approximation", () => {
    const date = { year: 2026, month: 3, day: 20 };
    const p = { latitude: 33.6844, longitude: 73.0479 };
    for (const school of [0, 1] as const) {
      const native = calculatePrayerDay(date, p, { method: 1, school });
      const approx = approximateReferenceAsr(date, p, school);
      const ref = calculateReferencePrayerDay(date, p, { method: 1, school });
      expect(ref.raw.Asr).toEqual(approx);
      expect(native.raw.Asr.status).toBe("calculated");
      if (
        native.raw.Asr.status === "calculated" &&
        approx.status === "calculated"
      )
        expect(Math.abs(native.raw.Asr.epochMs - approx.epochMs)).toBeLessThan(
          120_000,
        );
    }
  });
});
