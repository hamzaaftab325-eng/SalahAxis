import { describe, expect, it } from "vitest";
import {
  normalizeHeading,
  readHeading,
  shortestRotation,
} from "../../src/qibla-finder/orientation";

describe("Qibla orientation", () => {
  it("normalizes wraparound and uses the shortest arc", () => {
    expect(normalizeHeading(-1)).toBe(359);
    expect(shortestRotation(359, 1)).toBe(2);
    expect(shortestRotation(1, 359)).toBe(-2);
  });
  it("rejects relative, tilted, rotated-screen and invalid readings", () => {
    const event = { alpha: 270, beta: 0, gamma: 0, absolute: true };
    expect(readHeading(event, 0)).toEqual({ heading: 90, source: "absolute" });
    expect(readHeading({ ...event, absolute: false }, 0)).toBeNull();
    expect(readHeading({ ...event, beta: 90 }, 0)).toBeNull();
    expect(readHeading(event, 90)).toBeNull();
    expect(readHeading({ ...event, alpha: NaN }, 0)).toBeNull();
    expect(
      readHeading(
        { ...event, webkitCompassHeading: 90, webkitCompassAccuracy: -1 },
        0,
      ),
    ).toBeNull();
    expect(
      readHeading(
        { ...event, webkitCompassHeading: 90, webkitCompassAccuracy: 10 },
        0,
      ),
    ).toEqual({ heading: 90, source: "webkit" });
  });
});
