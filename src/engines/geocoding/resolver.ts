import { geoapify } from "./geoapify";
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
  if (provider !== null && provider !== "geoapify")
    throw new GeocodeError(400, "unsupported-geocoding-provider");
  if (key !== null && (!/^[A-Za-z0-9_-]{16,128}$/.test(key) || !provider))
    throw new GeocodeError(400, "invalid-geocoding-credentials");
  const local = offline ? await offline(address) : [];
  if (local.length) return local;
  if (provider === null || key === null)
    throw new GeocodeError(428, "developer-geocoding-credentials-required");
  const candidates = await geoapify(address, key, fetcher);
  if (!candidates.length) throw new GeocodeError(404, "address-not-found");
  return candidates;
}

/** Conservative native policy: no automatic city-level or ambiguous fallback. */
export function selectAddress(candidates: readonly Candidate[]): Candidate {
  const precise = candidates.filter(
    (candidate) =>
      candidate.confidence >= 0.9 &&
      candidate.matchType === "full_match" &&
      ["building", "street", "amenity"].includes(candidate.precision),
  );
  if (precise.length !== 1)
    throw new GeocodeError(409, "address-selection-required", candidates);
  return precise[0]!;
}
