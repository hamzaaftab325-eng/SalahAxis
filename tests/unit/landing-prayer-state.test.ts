import { expect, test } from "vitest";
import { prayerTileState } from "../../src/landing/prayer-tile-state";
import type { Dashboard } from "../../src/landing/data";

// Synthetic event fixtures for presentation tests only; not served by the app.
const fajr = { epochMs: 1000, hour: 5, minute: 28 };
const sunrise = { epochMs: 2000, hour: 6, minute: 57 };
const tomorrow = { epochMs: 86401000, hour: 5, minute: 29 };
const dashboard: Dashboard = {
  date: { year: 2026, month: 12, day: 4 },
  hijri: null,
  zone: "Asia/Karachi",
  coordinates: { latitude: 33.7, longitude: 73.1 },
  timings: {
    Fajr: fajr,
    Sunrise: sunrise,
    Dhuhr: null,
    Asr: null,
    Sunset: null,
    Maghrib: null,
    Isha: null,
  },
  next: { prayer: "Fajr", event: fajr },
  path: "/v1/timings",
  raw: null,
};

test("pending and failure never label uncalculated events unavailable", () => {
  expect(prayerTileState("Fajr", null, 0, "")).toEqual({
    state: "loading",
    status: "",
    time: "—",
  });
  expect(prayerTileState("Fajr", null, 0, "failure")).toEqual({
    state: "error",
    status: "",
    time: "—",
  });
  expect(prayerTileState("Dhuhr", dashboard, 0, "").state).toBe("unavailable");
});

test("active status is stable and sunrise remains a solar event", () => {
  expect(prayerTileState("Fajr", dashboard, 1, "")).toEqual({
    state: "next",
    status: "Next prayer",
    time: "05:28 AM",
  });
  expect(prayerTileState("Sunrise", dashboard, 3000, "").status).toBe(
    "Solar event",
  );
});

test("after Isha the Fajr tile retains today's time and identifies tomorrow", () => {
  expect(
    prayerTileState(
      "Fajr",
      { ...dashboard, next: { prayer: "Fajr", event: tomorrow } },
      80000000,
      "",
    ),
  ).toEqual({
    state: "next-day",
    status: "Next day: 05:29 AM",
    time: "05:28 AM",
  });
});
