import { describe, expect, it } from "vitest";
import { calculatePrayerDay } from "../../src/engines/prayer";
import { projectPolarReference } from "../../src/engines/prayer/polar-reference";

const point = { latitude: 69.6492, longitude: 18.9553 };
const summer = { year: 2026, month: 6, day: 21 };
const winter = { year: 2026, month: 12, day: 21 };
const clock = (ms: number) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Oslo",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(ms);

describe("polar physical events and reference diagnostics", () => {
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

  it("models coincident reference clocks without exposing them as real events", () => {
    const r = projectPolarReference(summer, point, { method: 3 });
    expect(r?.Sunrise?.status).toBe("reference-projection");
    expect(r?.Sunset?.status).toBe("reference-projection");
    expect(clock(r!.Sunrise!.epochMs)).toBe("00:46");
    expect(clock(r!.Sunset!.epochMs)).toBe("00:46");
    expect(clock(r!.Midnight!.epochMs)).toBe("12:46");
    expect(clock(r!.Firstthird!.epochMs)).toBe("08:46");
    expect(clock(r!.Lastthird!.epochMs)).toBe("16:46");
    expect(clock(r!.Imsak!.epochMs)).toBe("00:36");
  });

  it("models winter reference clocks independently of the native schedule", () => {
    const r = projectPolarReference(winter, point, { method: 3 });
    expect(clock(r!.Sunrise!.epochMs)).toBe("11:42");
    expect(clock(r!.Sunset!.epochMs)).toBe("11:42");
    expect(clock(r!.Asr!.epochMs)).toBe("12:14");
    expect(clock(r!.Fajr!.epochMs)).toBe("06:28");
    expect(clock(r!.Isha!.epochMs)).toBe("16:44");
    expect(r?.Asr?.status).toBe("reference-projection");
  });

  it("checks the seasonal reference projection without enabling prayer events", () => {
    const s = projectPolarReference(summer, point, { method: 15 });
    const w = projectPolarReference(winter, point, { method: 15 });
    expect(clock(s!.Fajr!.epochMs)).toBe("22:31");
    expect(clock(s!.Isha!.epochMs)).toBe("02:08");
    expect(clock(w!.Fajr!.epochMs)).toBe("09:51");
    expect(clock(w!.Isha!.epochMs)).toBe("13:29");
    expect(s?.Fajr?.status).toBe("reference-projection");
    expect(w?.Isha?.status).toBe("reference-projection");
  });

  it("does not project on ordinary days", () => {
    expect(
      projectPolarReference(
        summer,
        { latitude: 33, longitude: 73 },
        {
          method: 3,
        },
      ),
    ).toBeNull();
  });
});
