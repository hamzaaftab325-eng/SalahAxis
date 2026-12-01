import type { Coordinates } from "../../domain/coordinates";

export type Candidate = Readonly<{
  coordinates: Coordinates;
  formatted: string;
  precision: string;
  confidence: number;
  matchType: string;
  attribution: string;
  source: string;
  license?: string;
  provider: "geoapify" | "offline";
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
