import { defaultLocation, type Location } from "@/product/location";

export type CoordinateLocation = Extract<Location, { kind: "coordinates" }>;

export async function resolveDefaultCity(
  signal: AbortSignal,
): Promise<CoordinateLocation> {
  if (defaultLocation.kind !== "city") throw Error("Invalid default city");
  const response = await fetch(
    "/location-index/" + defaultLocation.country + ".json",
    { signal },
  );
  if (!response.ok) throw Error("Location directory unavailable");
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw Error("Invalid location directory");
  const city = data.find(
    (row) =>
      row &&
      row.name === defaultLocation.city &&
      typeof row.latitude === "number" &&
      Number.isFinite(row.latitude) &&
      Math.abs(row.latitude) <= 90 &&
      typeof row.longitude === "number" &&
      Number.isFinite(row.longitude) &&
      Math.abs(row.longitude) <= 180 &&
      Number.isSafeInteger(row.id),
  );
  if (!city) throw Error("Default city unavailable");
  return {
    kind: "coordinates",
    latitude: city.latitude,
    longitude: city.longitude,
    city: defaultLocation.city,
    country: defaultLocation.country,
    cityId: city.id,
  };
}

export function coordinateLabel(point: CoordinateLocation) {
  const label = (value: number, positive: string, negative: string) =>
    Math.abs(value).toFixed(4) + "° " + (value < 0 ? negative : positive);
  return (
    label(point.latitude, "N", "S") + " · " + label(point.longitude, "E", "W")
  );
}
