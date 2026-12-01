import type { Coordinates } from "../../domain/coordinates";

export type Provider = "geoapify" | "here" | "google" | "offline";

export const providerAttribution = {
  geoapify: { name: "Geoapify", url: "https://www.geoapify.com/" },
  here: { name: "HERE", url: "https://legal.here.com/" },
  google: {
    name: "Google Maps",
    url: "https://developers.google.com/maps/documentation/geocoding/policies",
  },
  offline: { name: "Offline dataset", url: null },
} as const;

export type Candidate = Readonly<{
  coordinates: Coordinates;
  formatted: string;
  precision: string;
  confidence: number | null;
  matchType: string;
  attribution: string;
  source: string;
  license?: string;
  provider: Provider;
}>;

export class GeocodeError extends Error {
  constructor(
    readonly status: number,
    readonly reason: string,
    readonly candidates?: readonly Candidate[],
  ) {
    super(reason);
  }
}

export function normalizeAddress(value: unknown): string {
  if (
    typeof value !== "string" ||
    value.length > 200 ||
    /[\p{Cc}\p{Cf}]/u.test(value)
  )
    throw new GeocodeError(400, "invalid-address");
  const normalized = value.normalize("NFC").trim().replace(/\s+/gu, " ");
  if (!normalized || normalized.length > 200)
    throw new GeocodeError(400, "invalid-address");
  return normalized;
}

export type Fetcher = typeof fetch;
