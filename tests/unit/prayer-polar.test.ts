import { describe, expect, it } from "vitest";
import { calculatePrayerDay } from "../../src/engines/prayer";

const point = { latitude: 69.6492, longitude: 18.9553 };
const summer = { year: 2026, month: 6, day: 21 };
const winter = { year: 2026, month: 12, day: 21 };
describe("polar physical events", () => {
  it("retains actual winter twilight without inventing horizon events", () => {
    const r = calculatePrayerDay(winter, point, { method: 3 });
    expect(r.raw.Sunrise.status).toBe("unavailable");
    expect(r.raw.Sunset.status).toBe("unavailable");
    expect(r.raw.Maghrib.status).toBe("unavailable");
    expect(r.raw.Asr.status).toBe("unavailable");
    expect(r.raw.Fajr.status).toBe("calculated");
    expect(r.raw.Isha.status).toBe("calculated");
    expect(r.raw.Midnight.status).toBe("unavailable");
  });

  it("keeps summer events unavailable when there is no crossing", () => {
    const r = calculatePrayerDay(summer, point, { method: 3 });
    for (const field of ["Fajr", "Sunrise", "Sunset", "Isha"] as const)
      expect(r.raw[field].status).toBe("unavailable");
  });

  it("does not pretend seasonal twilight is measured without an anchor", () => {
    const r = calculatePrayerDay(winter, point, { method: 15 });
    expect(r.raw.Fajr.status).toBe("unavailable");
    expect(r.raw.Isha.status).toBe("unavailable");
  });

});
