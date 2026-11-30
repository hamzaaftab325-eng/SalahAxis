import { describe, expect, it } from "vitest";
import { calculatePrayerDay, type Event } from "../../src/engines/prayer";
import { approximateEvening } from "../../src/engines/prayer/approximation";
import { calculateReferencePrayerDay } from "../../src/engines/prayer/reference";

const date = { year: 2026, month: 3, day: 20 };
const point = { latitude: 33.6844, longitude: 73.0479 };
function ms(event: Event): number {
  if (event.status !== "calculated") throw new Error(event.reason);
  return event.epochMs;
}

describe("provisional reference policy", () => {
  it("keeps native night conventions separate", () => {
    const options = { method: 1, rounding: "none" } as const;
    const native = calculatePrayerDay(date, point, options);
    const ref = calculateReferencePrayerDay(date, point, options);
    const sunset = ms(approximateEvening(date, point, 18, () => -0.833));
    const sunrise = ms(approximateEvening(date, point, 6, () => -0.833, -1));
    const length = sunrise + 86_400_000 - sunset;
    expect(ms(ref.raw.Firstthird)).toBe(Math.round(sunset + length / 3));
    expect(ms(ref.raw.Lastthird)).toBe(Math.round(sunset + (2 * length) / 3));
    expect(ms(ref.raw.Lastthird)).not.toBe(ms(native.raw.Lastthird));
    expect(ref.warnings).toContain("provisional-reference-conventions");
  });
  it("uses explicit midnight settings without altering native defaults", () => {
    const native = calculatePrayerDay(date, point, { method: 0 });
    const ref = calculateReferencePrayerDay(date, point, { method: 0 });
    const custom = calculateReferencePrayerDay(date, point, {
      method: 0,
      midnight: 1,
    });
    expect(native.midnightMode).toBe(1);
    expect(ref.midnightMode).toBe(0);
    expect(custom.midnightMode).toBe(1);
    const sunset = ms(custom.raw.Sunset);
    const length = ms(custom.raw.Fajr) + 86_400_000 - sunset;
    expect(ms(custom.raw.Firstthird)).toBe(Math.round(sunset + length / 3));
    expect(ms(custom.raw.Lastthird)).toBe(
      Math.round(sunset + (2 * length) / 3),
    );
  });
  it("applies a tuning offset only to its named field", () => {
    const base = calculateReferencePrayerDay(date, point, { method: 22 });
    const next = calculateReferencePrayerDay(date, point, {
      method: 22,
      tune: { Maghrib: 7 },
    });
    expect(ms(next.timings.Maghrib) - ms(base.timings.Maghrib)).toBe(420_000);
    expect(ms(next.timings.Isha)).toBe(ms(base.timings.Isha));
    expect(ms(next.timings.Midnight)).toBe(ms(base.timings.Midnight));
  });
});
