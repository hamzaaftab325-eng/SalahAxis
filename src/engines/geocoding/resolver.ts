import { geoapify } from "./geoapify";
import { here } from "./here";
import { google } from "./google";
import {
  GeocodeError,
  normalizeAddress,
  type Candidate,
  type Fetcher,
} from "./types";

export type OfflineLookup = (address: string) => Promise<readonly Candidate[]>;

/** Optional offline lookup is injected only after a licensed dataset is approved. */
export async function resolveCandidates(
  addressValue: unknown,
  headers: Headers,
  fetcher: Fetcher = fetch,
  offline?: OfflineLookup,
): Promise<readonly Candidate[]> {
  const address = normalizeAddress(addressValue);
  const provider = headers.get("x-geocoding-provider");
  const key = headers.get("x-geocoding-key");
  if (
    provider !== null &&
    provider !== "geoapify" &&
    provider !== "here" &&
    provider !== "google"
  )
    throw new GeocodeError(400, "unsupported-geocoding-provider");
  if (key !== null && (!/^[A-Za-z0-9_-]{16,128}$/.test(key) || !provider))
    throw new GeocodeError(400, "invalid-geocoding-credentials");
  const local = offline ? await offline(address) : [];
  if (local.length) return local;
  if (provider === null || key === null)
    throw new GeocodeError(428, "developer-geocoding-credentials-required");
  // Live provider acceptance is deferred for this production release.
  if (process.env.VERCEL_ENV === "production")
    throw new GeocodeError(503, "geocoding-provider-not-approved");
  // Public activation requires separate provider-contract approval.
  if (
    provider !== "geoapify" &&
    !(process.env.SALAHAXIS_APPROVED_GEOCODERS ?? "")
      .split(",")
      .includes(provider)
  )
    throw new GeocodeError(503, "geocoding-provider-not-approved");
  const adapter = { geoapify, here, google }[provider];
  const candidates = await adapter(address, key, fetcher);
  if (!candidates.length) throw new GeocodeError(404, "address-not-found");
  return candidates;
}

/** Conservative native policy: no automatic city-level or ambiguous fallback. */
export function selectAddress(candidates: readonly Candidate[]): Candidate {
  const precise = candidates.filter(
    (candidate) =>
      candidate.provider === "geoapify" &&
      candidate.confidence !== null &&
      candidate.confidence >= 0.9 &&
      candidate.matchType === "full_match" &&
      ["building", "street", "amenity"].includes(candidate.precision),
  );
  if (candidates.length !== 1 || precise.length !== 1)
    throw new GeocodeError(409, "address-selection-required", candidates);
  return precise[0]!;
}
