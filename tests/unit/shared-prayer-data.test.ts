import { expect, test } from "vitest";
import {
  civil,
  dateInZone,
  event,
  hijriLabel,
  iso,
  localTime,
  queryFor,
} from "@/product/prayer-data";
import { formatTime } from "@/prayer-times/data";
import { viewer } from "@/product/api-link";

test("shared date, time and event helpers retain presentation semantics", () => {
  expect(civil({ year: 2026, month: 12, day: 4 })).toEqual({
    year: 2026,
    month: 12,
    day: 4,
  });
  expect(civil({ year: 2026, month: 13, day: 4 })).toBeNull();
  expect(
    iso(dateInZone(Date.parse("2026-12-03T20:00:00Z"), "Asia/Karachi")),
  ).toBe("2026-12-04");
  const parsed = event({
    status: "calculated",
    epochMs: 1,
    local: { wall: { hour: 15, minute: 5 } },
  });
  expect(localTime(parsed)).toBe("03:05 PM");
  expect(formatTime(parsed, "12")).toBe(localTime(parsed));
  expect(formatTime(parsed, "24")).toBe("15:05");
  expect(event({ status: "unavailable" })).toBeNull();
  expect(formatTime(null, "24")).toBe("—");
  expect(hijriLabel(null)).toBe("Hijri date unavailable");
});

test("shared request helpers retain city, coordinate and viewer encoding", () => {
  const city = queryFor(
    { kind: "city", city: "Islamabad", country: "PK" },
    "3",
    "0",
  );
  expect(city).toBe(
    "method=3&school=0&calendarMethod=UAQ&city=Islamabad&country=PK",
  );
  const coordinates = queryFor(
    { kind: "coordinates", latitude: 33.68, longitude: 73.05 },
    "1",
    "1",
  );
  expect(new URLSearchParams(coordinates).get("latitude")).toBe("33.68");
  expect(viewer("/v1/methods")).toBe("/api-viewer?request=%2Fv1%2Fmethods");
});
