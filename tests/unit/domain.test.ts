import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { calendarNotice, calendarStatusLabel } from "../../src/domain/calendar";
import { isCoordinates } from "../../src/domain/coordinates";
import { timingFields, tuneOrder } from "../../src/domain/prayer-contract";
import { GET } from "../../src/app/api/health/route";
import { verifyReferenceCapture } from "../../src/testing/reference";

describe("foundation", () => {
  it("accepts bounded coordinates", () => {
    fc.assert(
      fc.property(
        fc.double({ min: -90, max: 90, noNaN: true }),
        fc.double({ min: -180, max: 180, noNaN: true }),
        (latitude, longitude) => isCoordinates({ latitude, longitude }),
      ),
      { seed: 20261130, numRuns: 1000 },
    );
  });
  it("rejects invalid coordinates", () => {
    for (const value of [
      null,
      {},
      { latitude: 91, longitude: 0 },
      { latitude: 0, longitude: 181 },
      { latitude: NaN, longitude: 0 },
      { latitude: 0, longitude: Infinity },
      { latitude: "0", longitude: 0 },
    ])
      expect(isCoordinates(value)).toBe(false);
  });
  it("keeps calendar estimates separate from confirmations", () => {
    expect(calendarNotice.body).toContain("follow the masjid you pray at");
    expect(
      calendarStatusLabel({
        status: "predicted",
        date: { year: 1448, month: 9, day: 1 },
        method: "UAQ",
        sourceVersion: "test-only",
      }),
    ).toContain("subject to confirmation");
    expect(
      calendarStatusLabel({ status: "unavailable", reason: "missing-source" }),
    ).toBe("Date unavailable");
  });
  it("preserves the research contract and independent offset order", () => {
    expect(new Set(timingFields).size).toBe(11);
    expect(tuneOrder).toHaveLength(9);
    expect(tuneOrder.indexOf("Maghrib")).toBeLessThan(
      tuneOrder.indexOf("Sunset"),
    );
  });
  it("reports native calculation readiness without claiming certification", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    const health = await response.json();
    const ready =
      health.geography.data === "verified" &&
      health.calendar.data === "verified" &&
      health.islamicContent.qiblaProbe === "passed" &&
      health.islamicContent.namesEngine === "verified";
    expect(health).toMatchObject({
      service: "SalahAxis",
      status: ready ? "ok" : "degraded",
      calculationServices: ready ? "native-candidate" : "degraded",
      apiContract: "1.0.0-candidate.1",
      releaseScope: "limited-engineering",
      authorityConfirmed: false,
      addressGeocoding: "production-gated",
      islamicContent: { publicContent: "not-available" },
    });
    if (ready) expect(health.phase).toBe(7);
    else expect(health.phase).toBeLessThan(7);
  });
  it("rejects failed captures", async () => {
    await expect(
      verifyReferenceCapture(
        { captureStatus: "transport-failure" },
        new Uint8Array(),
        {
          id: "sample",
          url: "https://api.aladhan.com/v1/methods",
          httpStatus: 200,
        },
      ),
    ).rejects.toThrow();
  });
});
