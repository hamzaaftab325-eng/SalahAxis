import { describe, expect, it } from "vitest";
import {
  decideHeading,
  normalizeHeading,
  readHeading,
  shortestRotation,
} from "../../src/qibla-finder/orientation";

const event = { alpha: 270, beta: 0, gamma: 0, absolute: true };

describe("Qibla orientation", () => {
  it("normalizes wraparound and uses the shortest arc", () => {
    expect(normalizeHeading(-1)).toBe(359);
    expect(shortestRotation(359, 1)).toBe(2);
    expect(shortestRotation(1, 359)).toBe(-2);
  });

  it("preserves face-up bearings and projects top edge at handheld pitches", () => {
    for (const alpha of [0, 45, 90, 180, 270, 359]) {
      for (const beta of [0, 30, 45, 60, 75]) {
        const sample = readHeading({ ...event, alpha, beta, gamma: 25 }, 0);
        expect(sample?.heading).toBeCloseTo(normalizeHeading(-alpha));
      }
    }
  });

  it("handles screen orientation using projected right and left axes", () => {
    expect(readHeading(event, 90)?.heading).toBeCloseTo(180);
    expect(readHeading(event, 270)?.heading).toBeCloseTo(0);
    // At alpha=0, beta=45, gamma=45 the right axis projects
    // east by cos(45) and north by sin(45)^2.
    const sample = readHeading({ ...event, alpha: 0, beta: 45, gamma: 45 }, 90);
    expect(sample?.heading).toBeCloseTo(54.735610317);
  });

  it("projects rear-camera axis rather than the vertical top edge", () => {
    for (const alpha of [0, 90, 180, 270]) {
      expect(readHeading({ ...event, alpha, beta: 90 }, 0)).toBeNull();
      for (const beta of [45, 75, 90, 110]) {
        expect(
          readHeading({ ...event, alpha, beta }, 0, "forward")?.heading,
        ).toBeCloseTo(normalizeHeading(-alpha));
      }
    }
    expect(readHeading(event, 0, "forward")).toBeNull();
    expect(
      readHeading({ ...event, alpha: 0, beta: 45, gamma: 45 }, 90, "forward")
        ?.heading,
    ).toBeCloseTo(305.264389683);
  });

  it("rejects relative-only, missing, invalid and singular projections", () => {
    expect(readHeading({ ...event, absolute: false }, 0)).toBeNull();
    expect(readHeading({ ...event, alpha: NaN }, 0)).toBeNull();
    expect(readHeading({ ...event, beta: null }, 0)).toBeNull();
    expect(readHeading(event, 45)).toBeNull();
    expect(readHeading({ ...event, beta: 89 }, 0)).toBeNull();
    expect(decideHeading({ ...event, beta: 90 }, 0).reason).toContain(
      "Point phone forward",
    );
  });

  it("preserves verified-quality flat WebKit scalar readings only", () => {
    const webkit = {
      ...event,
      absolute: false,
      webkitCompassHeading: 90,
      webkitCompassAccuracy: 10,
    };
    expect(readHeading(webkit, 0)).toEqual({
      heading: 90,
      source: "webkit",
    });
    expect(readHeading({ ...webkit, webkitCompassAccuracy: -1 }, 0)).toBeNull();
    expect(readHeading({ ...webkit, beta: 60 }, 0)).toBeNull();
    expect(readHeading({ ...webkit, beta: 90 }, 0, "forward")).toBeNull();
  });
});
