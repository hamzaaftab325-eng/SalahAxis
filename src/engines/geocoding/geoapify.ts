import { isCoordinates } from "../../domain/coordinates";
import { boundedJson } from "./bounded-json";
import { GeocodeError, type Candidate, type Fetcher } from "./types";

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new GeocodeError(502, "invalid-provider-response");
  return value as Record<string, unknown>;
}

function safeText(value: unknown, key: string, max = 512): string {
  if (
    typeof value !== "string" ||
    !value.trim() ||
    value.length > max ||
    value.includes(key) ||
    /[\p{Cc}\p{Cf}]/u.test(value)
  )
    throw new GeocodeError(502, "invalid-provider-response");
  return value;
}

/** One request to a fixed HTTPS origin. Never expose upstream bodies or URLs. */
export async function geoapify(
  address: string,
  key: string,
  fetcher: Fetcher = fetch,
): Promise<Candidate[]> {
  const url = new URL("https://api.geoapify.com/v1/geocode/search");
  url.searchParams.set("text", address);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "5");
  url.searchParams.set("apiKey", key);
  const signal = AbortSignal.timeout(5000);
  try {
    const response = await fetcher(url, {
      method: "GET",
      cache: "no-store",
      redirect: "error",
      signal,
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      void response.body?.cancel().catch(() => {});
      if (response.status === 429)
        throw new GeocodeError(429, "geocoding-quota-exceeded");
      if (response.status === 401 || response.status === 403)
        throw new GeocodeError(403, "geocoding-credentials-rejected");
      throw new GeocodeError(502, "geocoding-provider-unavailable");
    }
    const payload = record(await boundedJson(response.body, 128 * 1024));
    if (!Array.isArray(payload.results) || payload.results.length > 5)
      throw new GeocodeError(502, "invalid-provider-response");
    return payload.results.map((value) => {
      const row = record(value);
      const coordinates = { latitude: row.lat, longitude: row.lon };
      const rank = record(row.rank);
      const source = record(row.datasource);
      if (
        !isCoordinates(coordinates) ||
        typeof rank.confidence !== "number" ||
        !Number.isFinite(rank.confidence) ||
        rank.confidence < 0 ||
        rank.confidence > 1
      )
        throw new GeocodeError(502, "invalid-provider-response");
      return {
        provider: "geoapify" as const,
        coordinates,
        formatted: safeText(row.formatted, key),
        precision: safeText(row.result_type, key, 64),
        confidence: rank.confidence,
        matchType: safeText(rank.match_type, key, 64),
        attribution: safeText(source.attribution, key),
        source: safeText(source.sourcename, key, 128),
        ...(typeof source.license === "string"
          ? { license: safeText(source.license, key, 128) }
          : {}),
      };
    });
  } catch (error) {
    if (signal.aborted) throw new GeocodeError(504, "geocoding-timeout");
    if (error instanceof GeocodeError) throw error;
    throw new GeocodeError(502, "geocoding-provider-unavailable");
  }
}
