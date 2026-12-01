import { describe, expect, it, vi } from "vitest";
import { here } from "../../src/engines/geocoding/here";
import { google } from "../../src/engines/geocoding/google";
import {
  resolveCandidates,
  selectAddress,
} from "../../src/engines/geocoding/resolver";

const key = "synthetic-provider-test-key";
const hereItem = {
  position: { lat: 24.86, lng: 67.01 },
  address: { label: "Synthetic HERE address" },
  resultType: "houseNumber",
  houseNumberType: "PA",
  scoring: { queryScore: 1 },
};
const googleItem = {
  geometry: { location: { lat: 24.86, lng: 67.01 }, location_type: "ROOFTOP" },
  formatted_address: "Synthetic Google address",
  types: ["street_address"],
};
function fake(body: unknown) {
  return vi.fn<typeof fetch>(async () => Response.json(body));
}
describe("Optional HERE and Google provider adapters", () => {
  it("uses the HERE documented fixed endpoint and preserves provider score", async () => {
    const fetcher = fake({ items: [hereItem] });
    const rows = await here("Example & Street", key, fetcher);
    const url = new URL(String(fetcher.mock.calls[0]![0]));
    expect(url.origin + url.pathname).toBe(
      "https://geocode.search.hereapi.com/v1/geocode",
    );
    expect(url.searchParams.get("q")).toBe("Example & Street");
    expect(url.searchParams.get("apiKey")).toBe(key);
    expect(rows[0]).toMatchObject({
      provider: "here",
      confidence: 1,
      precision: "houseNumber",
    });
    expect(JSON.stringify(rows)).not.toContain(key);
    expect(() => selectAddress(rows)).toThrow("address-selection-required");
  });
  it("uses the Google v3 endpoint without inventing numeric confidence", async () => {
    const fetcher = fake({ status: "OK", results: [googleItem] });
    const rows = await google("Example", key, fetcher);
    const url = new URL(String(fetcher.mock.calls[0]![0]));
    expect(url.origin + url.pathname).toBe(
      "https://maps.googleapis.com/maps/api/geocode/json",
    );
    expect(url.searchParams.get("key")).toBe(key);
    expect(rows[0]).toMatchObject({
      provider: "google",
      confidence: null,
      attribution: "Google Maps",
    });
    expect(() => selectAddress(rows)).toThrow("address-selection-required");
  });
  it.each([
    ["OVER_QUERY_LIMIT", 429],
    ["REQUEST_DENIED", 403],
    ["OVER_DAILY_LIMIT", 429],
    ["UNKNOWN_ERROR", 502],
  ])("maps Google body status %s", async (status, expected) => {
    await expect(
      google("Example", key, fake({ status, error_message: key })),
    ).rejects.toMatchObject({ status: expected });
  });
  it("rejects malformed and credential-bearing responses", async () => {
    await expect(
      here(
        "Example",
        key,
        fake({ items: [{ ...hereItem, position: { lat: 100, lng: 0 } }] }),
      ),
    ).rejects.toMatchObject({ status: 502 });
    await expect(
      google(
        "Example",
        key,
        fake({
          status: "OK",
          results: [{ ...googleItem, formatted_address: key }],
        }),
      ),
    ).rejects.toMatchObject({ status: 502 });
    expect(
      await google(
        "Example",
        key,
        fake({ status: "ZERO_RESULTS", results: [] }),
      ),
    ).toEqual([]);
  });
  it("fails closed before an outbound request when provider activation is not approved", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("SALAHAXIS_APPROVED_GEOCODERS", "");
    try {
      const fetcher = fake({});
      for (const provider of ["here", "google"]) {
        await expect(
          resolveCandidates(
            "Example",
            new Headers({
              "X-Geocoding-Provider": provider,
              "X-Geocoding-Key": key,
            }),
            fetcher,
          ),
        ).rejects.toMatchObject({ status: 503 });
      }
      expect(fetcher).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllEnvs();
    }
  });
  it("allows only explicitly approved optional providers", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("SALAHAXIS_APPROVED_GEOCODERS", "here");
    try {
      const fetcher = fake({ items: [hereItem] });
      const headers = new Headers({
        "X-Geocoding-Provider": "here",
        "X-Geocoding-Key": key,
      });
      expect(
        (await resolveCandidates("Example", headers, fetcher))[0]?.provider,
      ).toBe("here");
      headers.set("X-Geocoding-Provider", "google");
      await expect(
        resolveCandidates("Example", headers, fetcher),
      ).rejects.toMatchObject({ status: 503 });
      expect(fetcher).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe("limited Phase 07 production release", () => {
  it("blocks all external providers in Vercel production before any fetch", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("SALAHAXIS_APPROVED_GEOCODERS", "geoapify,here,google");
    try {
      const fetcher = fake({});
      for (const provider of ["geoapify", "here", "google"]) {
        const headers = new Headers({
          "X-Geocoding-Provider": provider,
          "X-Geocoding-Key": key,
        });
        await expect(
          resolveCandidates("Example", headers, fetcher),
        ).rejects.toMatchObject({
          status: 503,
          reason: "geocoding-provider-not-approved",
        });
      }
      expect(fetcher).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
