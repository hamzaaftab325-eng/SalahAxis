import { isCoordinates } from "../../domain/coordinates";
import { record, safeText, requestProvider } from "./provider-http";
import { GeocodeError, type Candidate, type Fetcher } from "./types";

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
  const payload = await requestProvider(url, fetcher);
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

}
