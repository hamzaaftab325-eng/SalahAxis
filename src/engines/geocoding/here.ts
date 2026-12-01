import { isCoordinates } from "../../domain/coordinates";
import { record, requestProvider, safeText } from "./provider-http";
import { GeocodeError, type Candidate, type Fetcher } from "./types";

export async function here(
  address: string,
  key: string,
  fetcher: Fetcher = fetch,
): Promise<Candidate[]> {
  const url = new URL("https://geocode.search.hereapi.com/v1/geocode");
  url.searchParams.set("q", address);
  url.searchParams.set("limit", "5");
  url.searchParams.set("apiKey", key);
  const payload = await requestProvider(url, fetcher);
  if (!Array.isArray(payload.items) || payload.items.length > 5)
    throw new GeocodeError(502, "invalid-provider-response");
  return payload.items.map((value) => {
    const item = record(value);
    const position = record(item.position);
    const coordinates = { latitude: position.lat, longitude: position.lng };
    const score = record(item.scoring).queryScore;
    if (
      !isCoordinates(coordinates) ||
      typeof score !== "number" ||
      !Number.isFinite(score) ||
      score < 0 ||
      score > 1
    )
      throw new GeocodeError(502, "invalid-provider-response");
    const type = safeText(item.resultType, key, 64);
    return {
      provider: "here",
      coordinates,
      formatted: safeText(record(item.address).label, key),
      precision: type,
      confidence: score,
      matchType:
        item.houseNumberType === "PA" ? "point-address" : "query-score",
      attribution: "HERE",
      source: "HERE Geocoding and Search",
    };
  });
}
