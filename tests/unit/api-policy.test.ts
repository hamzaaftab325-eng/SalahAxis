import { describe, expect, it } from "vitest";
import {
  Admission,
  API_LIMITS,
  ResponseCache,
  cacheKey,
  preflight,
  withApiPolicy,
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
  it("enforces the weighted budget and resets only after a minute", () => {
    const budget = new Admission();
    for (let i = 0; i < 75; i++) {
      const release = budget.acquire(8, 1000);
      expect(release).toBeDefined();
      release!();
    }
    expect(budget.acquire(1, 60999)).toBeUndefined();
    expect(budget.acquire(1, 61000)).toBeDefined();
  });
  it("evicts oldest cache entries and excludes credential-bearing requests", () => {
    const cache = new ResponseCache();
    for (let i = 0; i <= API_LIMITS.cacheEntries; i++)
      cache.put(String(i), "value", 100);
    expect(cache.get("0", 101)).toBeUndefined();
    expect(cache.get(String(API_LIMITS.cacheEntries), 101)).toBe("value");
    const url = "https://example.test/v1/methods";
    for (const header of [
      "authorization",
      "cookie",
      "x-geocoding-key",
      "x-geocoding-provider",
    ]) {
      expect(
        cacheKey(new Request(url, { headers: { [header]: "synthetic" } })),
      ).toBeUndefined();
    }
  });
  it("rejects misplaced provider credentials before invoking the handler", async () => {
    for (const header of ["x-geocoding-key", "x-geocoding-provider"]) {
      const result = await withApiPolicy(
        new Request("https://example.test/v1/methods", {
          headers: { [header]: "synthetic" },
        }),
        () => {
          throw new Error("handler must not run");
        },
      );
      expect(result.status).toBe(400);
      expect(await result.json()).toMatchObject({
        reason: "geocoding-credentials-not-applicable",
      });
    }
  });
  it("normalizes only allowlisted tracking parameters in public GET cache keys", () => {
    const url = "https://example.test/v1/timings/01-12-2026?method=1";
    const clean = new Request(url);
    expect(
      cacheKey(new Request(url + "&utm_source=chatgpt.com&utm_campaign=test")),
    ).toBe(cacheKey(clean));
    expect(cacheKey(new Request(url + "&utm_unknown=x"))).not.toBe(
      cacheKey(clean),
    );
    expect(cacheKey(new Request(url + "&method=2"))).not.toBe(cacheKey(clean));
  });
  it("strips tracking without changing duplicate inputs or private requests", async () => {
    const echo = (request: Request) =>
      Response.json({ query: new URL(request.url).searchParams.toString() });
    const publicResponse = await withApiPolicy(
      new Request(
        "https://example.test/v1/nextPrayer?method=1&method=2&utm_source=a&utm_source=b&unknown=x",
      ),
      echo,
    );
    expect(await publicResponse.json()).toEqual({
      query: "method=1&method=2&unknown=x",
    });
    const privateResponse = await withApiPolicy(
      new Request(
        "https://example.test/v1/nextPrayerByAddress?address=Example&utm_source=a",
      ),
      echo,
    );
    expect(await privateResponse.json()).toEqual({
      query: "address=Example&utm_source=a",
    });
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
