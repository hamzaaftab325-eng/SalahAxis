import { describe, expect, it } from "vitest";
import {
  parseDailyRequest,
  requestDate,
} from "../../src/server/prayer-api-input";

const base = "https://example.test/v1/timings/01-12-2026?";
const valid = "latitude=33.6844&longitude=73.0479&method=1";
describe("Phase 07 daily prayer request candidate", () => {
  it("accepts strict Gregorian dates", () => {
    expect(requestDate("29-02-2024")).toEqual({
      year: 2024,
      month: 2,
      day: 29,
    });
    expect(requestDate("2024-02-29")).toEqual(requestDate("29-02-2024"));
    for (const date of ["29-02-2023", "31-04-2024", "2024-2-1", "2100-01-01"])
      expect(() => requestDate(date)).toThrow();
  });
  it("parses coordinates and explicit options", () => {
    expect(
      parseDailyRequest(base + valid + "&school=1", "coordinates"),
    ).toMatchObject({
      mode: "coordinates",
      options: { method: 1, school: 1, highLatitude: 3 },
      input: { coordinates: { latitude: 33.6844, longitude: 73.0479 } },
    });
  });
  it.each([
    "latitude=91&longitude=0&method=1",
    "latitude=1e2&longitude=0&method=1",
    "latitude=&longitude=0&method=1",
    "latitude=0&longitude=181&method=1",
    "latitude=0&longitude=0",
    "latitude=0&longitude=0&method=99",
    "latitude=0&longitude=0&method=4",
    valid + "&method=2",
    valid + "&school=2",
    valid + "&latitudeAdjustmentMethod=0",
    valid + "&ramadan=yes",
    valid + "&timezonestring=%2B05%3A00",
    valid + "&unknown=1",
  ])("rejects malformed query %s", (query) => {
    expect(() => parseDailyRequest(base + query, "coordinates")).toThrow();
  });
  it("supports native tuning, twilight, rounding and custom method settings", () => {
    const query =
      base +
      valid +
      "&tune=1,2,3,4,5,6,7,8,9&shafaq=ahmer&rounding=none&imsakMinutes=12";
    expect(parseDailyRequest(query, "coordinates").options).toMatchObject({
      shafaq: "ahmer",
      rounding: "none",
      imsakMinutes: 12,
      tune: { Imsak: 1, Fajr: 2, Maghrib: 6, Sunset: 7, Midnight: 9 },
    });
    const custom =
      base + "latitude=0&longitude=0&method=99&fajrAngle=18&ishaMinutes=90";
    expect(parseDailyRequest(custom, "coordinates").options.custom).toEqual({
      fajr: 18,
      isha: { minutes: 90 },
    });
    for (const suffix of [
      "&ishaAngle=17",
      "&fajrAngle=20",
      "&tune=1,2",
      "&rounding=bad",
    ])
      expect(() => parseDailyRequest(custom + suffix, "coordinates")).toThrow();
    expect(() =>
      parseDailyRequest(base + valid + "&fajrAngle=18", "coordinates"),
    ).toThrow();
  });
  it("accepts a city and ISO country code without guessing", () => {
    expect(
      parseDailyRequest(base + "city=Karachi&country=pk&method=1", "city"),
    ).toMatchObject({ mode: "city", city: "Karachi", country: "PK" });
    expect(() =>
      parseDailyRequest(
        base + "city=Karachi&country=Pakistan&method=1",
        "city",
      ),
    ).toThrow();
  });
});
