import { isCoordinates } from "../../domain/coordinates";
import { record, requestProvider, safeText } from "./provider-http";
import { GeocodeError, type Candidate, type Fetcher } from "./types";

/** v3 contract. Google does not publish a numeric confidence score. */
export async function google(
  address: string,
  key: string,
  fetcher: Fetcher = fetch,
): Promise<Candidate[]> {
  const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
  url.searchParams.set("address", address);
  url.searchParams.set("key", key);
  const payload = await requestProvider(url, fetcher);
  switch (payload.status) {
    case "ZERO_RESULTS":
      return [];
    case "OVER_QUERY_LIMIT":
      throw new GeocodeError(429, "geocoding-quota-exceeded");
    case "REQUEST_DENIED":
      throw new GeocodeError(403, "geocoding-credentials-rejected");
    case "OVER_DAILY_LIMIT":
      throw new GeocodeError(429, "geocoding-account-or-quota-limited");
    case "OK":
      break;
    default:
      throw new GeocodeError(502, "geocoding-provider-unavailable");
  }
  if (!Array.isArray(payload.results) || payload.results.length > 20)
    throw new GeocodeError(502, "invalid-provider-response");
  return payload.results.slice(0, 5).map((value) => {
    const item = record(value);
    const geometry = record(item.geometry);
    const position = record(geometry.location);
    const coordinates = { latitude: position.lat, longitude: position.lng };
    if (
      !isCoordinates(coordinates) ||
      !Array.isArray(item.types) ||
      !item.types.every((type) => typeof type === "string") ||
      (item.partial_match !== undefined &&
        typeof item.partial_match !== "boolean")
    )
      throw new GeocodeError(502, "invalid-provider-response");
    const precision = safeText(geometry.location_type, key, 64);
    return {
      provider: "google",
      coordinates,
      formatted: safeText(item.formatted_address, key),
      precision,
      confidence: null,
      matchType:
        item.partial_match === true ? "partial-match" : "provider-result",
      attribution: "Google Maps",
      source: "Google Geocoding API v3",
    };
  });
}
