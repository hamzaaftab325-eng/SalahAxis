import { existsSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  resolveCandidates,
  selectAddress,
} from "../../src/engines/geocoding/resolver";
import {
  dailyPrayerResponse,
  calendarPrayerResponse,
  nextPrayerResponse,
} from "../../src/server/prayer-api";

const key = "synthetic-test-key-123456";
const headers = new Headers({
  "X-Geocoding-Provider": "geoapify",
  "X-Geocoding-Key": key,
});
const fixture = {
  lat: 24.86,
  lon: 67.01,
  formatted: "Synthetic test address",
  result_type: "building",
  rank: { confidence: 1, match_type: "full_match" },
  datasource: {
    sourcename: "synthetic",
    attribution: "Synthetic fixture only",
  },
};
const fake = (results = [fixture]) =>
  vi.fn<typeof fetch>(async () => Response.json({ results }));

describe("Hybrid geocoding (synthetic provider responses only)", () => {
  beforeEach(() => {
    // A deployment build inherits VERCEL_ENV=production. These fixtures
    // exercise the non-production path with injected fetchers only.
    vi.stubEnv("VERCEL_ENV", "preview");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("calls a fixed origin exactly once and preserves provenance", async () => {
    const fetcher = fake();
    const results = await resolveCandidates(
      "  Example   Street ",
      headers,
      fetcher,
    );
    expect(fetcher).toHaveBeenCalledTimes(1);
    const url = new URL(String(fetcher.mock.calls[0]![0]));
    expect(url.origin).toBe("https://api.geoapify.com");
    expect(url.searchParams.get("text")).toBe("Example Street");
    expect(url.searchParams.has("apiKey")).toBe(false);
    expect(fetcher.mock.calls[0]![1]).toMatchObject({
      redirect: "error",
      cache: "no-store",
      headers: { Accept: "application/json", "x-api-key": key },
    });
    expect(selectAddress(results).coordinates).toEqual({
      latitude: 24.86,
      longitude: 67.01,
    });
    expect(JSON.stringify(results)).not.toContain(key);
  });
  it("does not retry a quota or provider failure", async () => {
    for (const status of [429, 500, 503]) {
      const fetcher = vi.fn<typeof fetch>(
        async () => new Response(null, { status }),
      );
      await expect(
        resolveCandidates("Example", headers, fetcher),
      ).rejects.toMatchObject({ status: status === 429 ? 429 : 502 });
      expect(fetcher).toHaveBeenCalledTimes(1);
    }
  });
  it("does not call a provider without credentials or with an arbitrary provider", async () => {
    const fetcher = fake();
    await expect(
      resolveCandidates("Example", new Headers(), fetcher),
    ).rejects.toMatchObject({ status: 428 });
    await expect(
      resolveCandidates(
        "Example",
        new Headers({ "X-Geocoding-Provider": "https://example.com" }),
        fetcher,
      ),
    ).rejects.toMatchObject({ status: 400 });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it.each([
    [401, 403],
    [403, 403],
    [429, 429],
    [500, 502],
  ])(
    "maps provider status %s to %s without leaking provider bodies",
    async (upstream, status) => {
      const fetcher = vi.fn<typeof fetch>(
        async () => new Response(key, { status: upstream }),
      );
      await expect(
        resolveCandidates("Example", headers, fetcher),
      ).rejects.toMatchObject({ status });
    },
  );
  it("rejects invalid coordinates, leaked credentials, oversized responses and missing matches", async () => {
    for (const row of [
      { ...fixture, lat: 91 },
      { ...fixture, formatted: key },
    ])
      await expect(
        resolveCandidates("Example", headers, fake([row])),
      ).rejects.toMatchObject({ status: 502 });
    await expect(
      resolveCandidates("Example", headers, fake([])),
    ).rejects.toMatchObject({ status: 404 });
    const large = vi.fn<typeof fetch>(
      async () => new Response("x".repeat(140000)),
    );
    await expect(
      resolveCandidates("Example", headers, large),
    ).rejects.toMatchObject({ status: 502 });
  });
  it("returns candidates rather than silently selecting an ambiguous or imprecise address", async () => {
    const ambiguous = await resolveCandidates(
      "Example",
      headers,
      fake([fixture, { ...fixture, lat: 25 }]),
    );
    expect(() => selectAddress(ambiguous)).toThrow(
      "address-selection-required",
    );
    const city = await resolveCandidates(
      "Example",
      headers,
      fake([{ ...fixture, result_type: "city" }]),
    );
    expect(() => selectAddress(city)).toThrow("address-selection-required");
  });
  it("prioritizes an injected offline candidate without external requests", async () => {
    const fetcher = fake();
    const candidate = selectAddress(
      await resolveCandidates("Example", headers, fetcher),
    );
    fetcher.mockClear();
    const offline = async () => [
      { ...candidate, provider: "offline" as const },
    ];
    expect(
      (await resolveCandidates("Example", new Headers(), fetcher, offline))[0]
        ?.provider,
    ).toBe("offline");
    expect(fetcher).not.toHaveBeenCalled();
  });
  it.skipIf(!existsSync("generated/calendar/uaq.json"))(
    "executes all real calculation handlers with a synthetic geocode, without affecting coordinate queries",
    async () => {
      const fetcher = fake();
      const req = (path: string) =>
        new Request(
          "https://example.test/v1/" + path + "?address=Example&method=1",
          { headers },
        );
      const daily = await dailyPrayerResponse(
        req("timingsByAddress/01-12-2026"),
        "01-12-2026",
        "address",
        fetcher,
      );
      expect(daily.status).toBe(200);
      const data = await daily.json();
      expect(data.metadata.address.provider).toBe("geoapify");
      expect(data.metadata.location.timeZone).toBe("Asia/Karachi");
      const direct = await dailyPrayerResponse(
        new Request(
          "https://example.test/v1/timings/01-12-2026?latitude=24.86&longitude=67.01&method=1",
        ),
        "01-12-2026",
        "coordinates",
        fetcher,
      );
      expect(direct.status).toBe(200);
      expect((await direct.json()).timings).toEqual(data.timings);
      expect(fetcher).toHaveBeenCalledTimes(1);
      for (const [period, hijri] of [
        [["2024", "2"], false],
        [["1445", "9"], true],
      ] as const) {
        const response = await calendarPrayerResponse(
          req("calendar"),
          [...period],
          "address",
          hijri,
          fetcher,
        );
        expect(response.status).toBe(200);
        expect((await response.json()).rows.length).toBeGreaterThanOrEqual(29);
      }
      const next = await nextPrayerResponse(
        new Request(
          "https://example.test/v1/nextPrayerByAddress?address=Example&method=1&at=2026-12-01T18:00:00Z",
          { headers },
        ),
        undefined,
        "address",
        fetcher,
      );
      expect(next.status).toBe(200);
      expect(await next.json()).toMatchObject({ prayer: "Fajr" });
      expect(fetcher).toHaveBeenCalledTimes(4);
    },
    30000,
  );
});
