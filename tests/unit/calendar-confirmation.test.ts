import { describe, expect, it } from "vitest";
import { localConfirmationEvidence } from "../../src/engines/calendar/schedules";
import type { CalendarResult } from "../../src/domain/calendar";

const fixture: Extract<CalendarResult, { status: "confirmed" }> = {
  status: "confirmed",
  date: { year: 1448, month: 9, day: 1 },
  locality: "Synthetic test locality",
  authority: "Synthetic test authority",
  sourceUrl: "https://example.org/test",
  announcedAt: "2027-02-07T12:00:00Z",
};

describe("local confirmation evidence shape", () => {
  it("rejects impossible timestamps and accepts canonical UTC timestamps", () => {
    for (const announcedAt of [
      "2026-02-30T00:00:00Z",
      "2026-04-31T00:00:00Z",
      "2026-01-01T24:00:00Z",
      "2026-01-01T00:00:60Z",
      "2026-01-01T00:00:00+05:00",
    ])
      expect(localConfirmationEvidence({ ...fixture, announcedAt })).toBe(
        false,
      );
    expect(localConfirmationEvidence(fixture)).toBe(true);
    expect(
      localConfirmationEvidence({
        ...fixture,
        announcedAt: "2028-02-29T12:00:00.123Z",
      }),
    ).toBe(true);
  });
});
