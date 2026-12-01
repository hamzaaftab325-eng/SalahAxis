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
