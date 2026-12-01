import { describe, expect, it } from "vitest";
import {
  Admission,
  API_LIMITS,
  ResponseCache,
  cacheKey,
  preflight,
} from "../../src/server/api-policy";
import { formatLocal } from "../../src/server/api-contract";
import { calendarDates } from "../../src/server/prayer-period";

describe("Phase 07 policy", () => {
  it("bounds concurrency and releases admission once", () => {
    const budget = new Admission();
    const releases = Array.from(
      { length: API_LIMITS.active },
      () => budget.acquire(1, 1000)!,
    );
    expect(budget.acquire(1, 1000)).toBeUndefined();
    releases[0]!();
    releases[0]!();
    expect(budget.acquire(1, 1000)).toBeDefined();
    expect(budget.acquire(1, 1000)).toBeUndefined();
  });
  it("bounds cache TTL and keys by query and release", () => {
    const cache = new ResponseCache();
    cache.put("a", "value", 100);
    expect(cache.get("a", 101)).toBe("value");
    expect(cache.get("a", 100 + API_LIMITS.cacheTtlMs)).toBeUndefined();
    cache.put("large", "x".repeat(API_LIMITS.cacheEntryBytes + 1));
    expect(cache.get("large")).toBeUndefined();
    const url = "https://example.test/v1/timings/01-12-2026?";
    const request = new Request(url + "method=1&latitude=10&longitude=20");
    expect(cacheKey(request, "a")).toBe(
      cacheKey(new Request(url + "longitude=20&method=1&latitude=10"), "a"),
    );
    expect(cacheKey(request, "a")).not.toBe(cacheKey(request, "b"));
    expect(cacheKey(request)).not.toBe(
      cacheKey(new Request(url + "method=2&latitude=10&longitude=20")),
    );
    expect(
      cacheKey(new Request("https://example.test/v1/nextPrayer")),
    ).toBeUndefined();
    expect(
      cacheKey(
        new Request(
          "https://example.test/v1/timingsByAddress/01-12-2026?address=Example",
        ),
      ),
    ).toBeUndefined();
  });
  it("allows public preflight but rejects browser geocoding", () => {
    expect(
      preflight(
        new Request("https://example.test/v1/methods", {
          method: "OPTIONS",
          headers: {
            Origin: "https://client.test",
            "Access-Control-Request-Method": "GET",
          },
        }),
        "GET",
      ).status,
    ).toBe(204);
    expect(
      preflight(
        new Request("https://example.test/v1/geocode", {
          method: "OPTIONS",
          headers: { Origin: "https://client.test" },
        }),
        "POST",
      ).status,
    ).toBe(403);
  });
  it("supports inclusive bounded range boundaries", () => {
    expect(
      calendarDates(["from", "28-02-2024", "to", "01-03-2024"]),
    ).toHaveLength(3);
    expect(() =>
      calendarDates(["from", "02-03-2024", "to", "01-03-2024"]),
    ).toThrow();
    expect(() =>
      calendarDates(["from", "01-01-2024", "to", "01-01-2025"]),
    ).toThrow();
  });
  it("preserves UTC when historical seconds cannot use minute offsets", () => {
    const instant = {
      epochMs: 0,
      utc: "1970-01-01T00:00:00.000Z",
      timeZone: "Example",
      wall: {
        year: 1970,
        month: 1,
        day: 1,
        hour: 5,
        minute: 0,
        second: 0,
        millisecond: 0,
      },
      offsetSeconds: 18000,
    };
    expect(formatLocal(instant, false)).toBe("05:00");
    expect(formatLocal(instant, true)).toBe("1970-01-01T05:00:00.000+05:00");
    expect(formatLocal({ ...instant, offsetSeconds: 18001 }, true)).toBe(
      instant.utc,
    );
  });
});
