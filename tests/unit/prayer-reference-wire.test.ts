import { describe, expect, it } from "vitest";
import { projectReferenceWire } from "../../src/engines/prayer/reference-wire";

describe("reference wire formatting remains separate from physical time", () => {
  const date = { year: 2026, month: 6, day: 21 };

  it("projects after-midnight Isha onto the requested reference date", () => {
    const actual = Date.parse("2026-06-22T00:15:00+01:00");
    const wire = projectReferenceWire(date, "Isha", actual, "Europe/London");
    expect(wire?.epochMs).toBe(Date.parse("2026-06-21T00:15:00+01:00"));
    expect(wire?.sourceEpochMs).toBe(actual);
    expect(wire?.status).toBe("reference-wire-projection");
  });

  it("retains ordinary night divisions on the following civil date", () => {
    const actual = Date.parse("2026-06-22T03:15:00+01:00");
    const wire = projectReferenceWire(
      date,
      "Lastthird",
      actual,
      "Europe/London",
    );
    expect(wire?.epochMs).toBe(actual);
  });

  it("shifts polar night subdivisions with their projected sunset anchor", () => {
    const sunset = Date.parse("2026-06-22T00:46:00+02:00");
    const midnight = Date.parse("2026-06-22T12:46:00+02:00");
    const wire = projectReferenceWire(
      date,
      "Midnight",
      midnight,
      "Europe/Oslo",
      sunset,
      "polar-projection",
    );
    expect(wire?.epochMs).toBe(Date.parse("2026-06-21T12:46:00+02:00"));
    expect(wire?.source).toBe("polar-projection");
  });

  it("does not invent a wall time in a daylight-saving gap", () => {
    const actual = Date.parse("2026-03-28T01:30:00Z");
    expect(
      projectReferenceWire(
        { year: 2026, month: 3, day: 29 },
        "Fajr",
        actual,
        "Europe/London",
      ),
    ).toBeNull();
  });

  it("rejects ambiguous wall times created by date rebasing", () => {
    const actual = Date.parse("2026-10-24T01:30:00+01:00");
    expect(
      projectReferenceWire(
        { year: 2026, month: 10, day: 25 },
        "Fajr",
        actual,
        "Europe/London",
      ),
    ).toBeNull();
  });
});
