import { describe, expect, it } from "vitest";
import {
  calculateCivilPrayerDay,
  CivilTimeZone,
  parseCivilDate,
  resolveLocation,
  type WallTime,
} from "../../src/engines/geography";
import { calculatePrayerDay, FIELDS } from "../../src/engines/prayer";

const hour = 3_600_000;
const point = { latitude: 24.86, longitude: 67.01 };
const wall = (date: string, h: number, m: number): WallTime => ({
  ...parseCivilDate(date),
  hour: h,
  minute: m,
  second: 0,
  millisecond: 0,
});

describe("Phase 04 civil time", () => {
  it("validates Gregorian dates and named IANA zones", () => {
    expect(parseCivilDate("2024-02-29").day).toBe(29);
    for (const input of ["2023-02-29", "2024-04-31", "24-01-01", "2024-2-1"])
      expect(() => parseCivilDate(input)).toThrow(RangeError);
    for (const input of ["Mars/Olympus", "+05:00", "", " Asia/Karachi"])
      expect(() => new CivilTimeZone(input)).toThrow(RangeError);
  });
  it.each([
    ["America/New_York", "2024-03-10", 23],
    ["America/New_York", "2024-11-03", 25],
    ["Australia/Lord_Howe", "2024-10-06", 23.5],
    ["Asia/Kathmandu", "1986-01-01", 23.75],
    ["Pacific/Kwajalein", "1969-09-30", 47],
    ["Asia/Karachi", "2026-12-01", 24],
  ] as const)("maps %s %s to %s hours", (zone, date, hours) => {
    const result = new CivilTimeZone(zone).civilDay(parseCivilDate(date));
    expect(result.status).toBe("available");
    if (result.status === "available")
      expect(result.durationMs).toBe(hours * hour);
  });
  it("rejects skipped days and distinguishes ambiguous local times", () => {
    expect(
      new CivilTimeZone("Pacific/Apia").civilDay(parseCivilDate("2011-12-30")),
    ).toEqual({ status: "unavailable", reason: "skipped-civil-date" });
    const ny = new CivilTimeZone("America/New_York");
    expect(ny.resolveWallTime(wall("2024-03-10", 2, 30)).status).toBe(
      "unavailable",
    );
    const repeated = ny.resolveWallTime(wall("2024-11-03", 1, 30));
    expect(repeated.status).toBe("ambiguous");
    if (repeated.status === "ambiguous")
      expect(repeated.instants.map((item) => item.utc)).toEqual([
        "2024-11-03T05:30:00.000Z",
        "2024-11-03T06:30:00.000Z",
      ]);
  });
  it("preserves second-level historical offsets", () => {
    const result = new CivilTimeZone("Europe/Paris").localize(
      Date.UTC(1900, 0, 1),
    );
    expect(result.offsetSeconds).toBe(561);
    expect(result.wall.second).toBe(21);
  });
  it("does not guess missing geographic information", () => {
    expect(resolveLocation({ coordinates: point })).toMatchObject({
      status: "unavailable",
      reason: "timezone-dataset-unavailable",
    });
    expect(
      resolveLocation({ coordinates: point, timeZone: "Asia/Karachi" }),
    ).toMatchObject({
      status: "resolved",
      provenance: { kind: "caller-supplied" },
    });
    expect(() =>
      resolveLocation({ coordinates: { latitude: 91, longitude: 0 } }),
    ).toThrow(RangeError);
  });
  it("preserves all eleven original event instants and their unavailability", () => {
    const date = parseCivilDate("2026-12-01");
    const options = { method: 1, school: 1, rounding: "none" } as const;
    const native = calculatePrayerDay(date, point, options);
    const result = calculateCivilPrayerDay(
      date,
      { coordinates: point, timeZone: "Asia/Karachi" },
      options,
    );
    expect(result.status).toBe("calculated");
    if (result.status !== "calculated") throw new Error("Missing schedule");
    expect(result.native).toEqual(native);
    for (const field of FIELDS) {
      const event = result.timings[field];
      expect(event).toMatchObject(native.timings[field]);
      if (event.status === "calculated")
        expect(event.local.offsetSeconds).toBe(18000);
    }
  });
  it("selects the correct solar date across the International Date Line", () => {
    const date = parseCivilDate("2026-12-01");
    const result = calculateCivilPrayerDay(
      date,
      {
        coordinates: { latitude: 1.87, longitude: -157.4 },
        timeZone: "Pacific/Kiritimati",
      },
      { method: 3 },
    );
    expect(result.status).toBe("calculated");
    if (result.status !== "calculated") throw new Error("Missing schedule");
    expect(result.solarDate).toEqual(parseCivilDate("2026-11-30"));
    expect(result.raw.Dhuhr).toMatchObject({ local: { wall: date } });
  });
  it("returns unavailable for a repeated date with two transits", () => {
    const result = calculateCivilPrayerDay(
      parseCivilDate("1969-09-30"),
      {
        coordinates: { latitude: 8.72, longitude: 167.73 },
        timeZone: "Pacific/Kwajalein",
      },
      { method: 3 },
    );
    expect(result).toMatchObject({
      status: "unavailable",
      reason: "multiple-local-solar-transits",
    });
  });
});
