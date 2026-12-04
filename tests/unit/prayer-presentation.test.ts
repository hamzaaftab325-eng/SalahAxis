import { expect, test } from "vitest";
import {
  countdownProgress,
  dailyEventState,
  daylightDuration,
} from "../../src/prayer-times/presentation";
import type { Row, Snapshot } from "../../src/prayer-times/data";
import { timingFields } from "../../src/domain/prayer-contract";

// Synthetic event times test presentation arithmetic only.
const date = { year: 2026, month: 12, day: 4 };
const event = (hour: number) => ({ hour, minute: 0, epochMs: hour * 3600000 });
const timings = Object.fromEntries(
  timingFields.map((name) => [name, null]),
) as Row["timings"];
Object.assign(timings, {
  Fajr: event(5),
  Sunrise: event(7),
  Dhuhr: event(12),
  Asr: event(15),
  Sunset: event(17),
  Maghrib: event(17),
  Isha: event(19),
});
const snapshot: Snapshot = {
  date,
  zone: "Asia/Karachi",
  coordinates: { latitude: 33.7, longitude: 73.1 },
  row: { date, hijri: null, timings, reason: "" },
  next: { prayer: "Asr", event: event(15), date },
};

test("pending schedule does not claim calculated events are unavailable", () => {
  expect(dailyEventState("Fajr", null, 0)).toBe("");
  expect(dailyEventState("Sunrise", null, 0)).toBe("");
  expect(countdownProgress(null, 0)).toBeNull();
  expect(daylightDuration(null)).toBeNull();
});

test("daily event status and interval progress use native event fields", () => {
  const now = 13.5 * 3600000;
  expect(dailyEventState("Asr", snapshot, now)).toBe("Next");
  expect(dailyEventState("Fajr", snapshot, now)).toBe("Time passed");
  expect(dailyEventState("Sunrise", snapshot, now)).toBe("Solar event");
  expect(dailyEventState("Isha", snapshot, now)).toBe("Upcoming");
  expect(countdownProgress(snapshot, now)).toBe(0.5);
  expect(daylightDuration(snapshot)).toBe(600);
  expect(dailyEventState("Asr", { ...snapshot, row: null }, now)).toBe(
    "Unavailable",
  );
});

test("the next-day Fajr is distinct from today's elapsed event", () => {
  const tomorrow = {
    ...snapshot,
    next: {
      prayer: "Fajr" as const,
      date: { ...date, day: 5 },
      event: { ...event(5), epochMs: 29 * 3600000 },
    },
  };
  expect(dailyEventState("Fajr", tomorrow, 20 * 3600000)).toBe("Time passed");
  expect(dailyEventState("Isha", tomorrow, 19 * 3600000)).toBe("Time passed");
  expect(dailyEventState("Sunrise", tomorrow, 20 * 3600000)).toBe(
    "Solar event",
  );
  expect(countdownProgress(tomorrow, 20 * 3600000)).toBe(0.1);
  expect(countdownProgress(snapshot, 4 * 3600000)).toBeNull();
});
