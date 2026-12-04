import type { Location } from "./location";
import { finite, record } from "./prayer-data";

const plannerDeviceKey = "salahaxis:planner-device";

function coordinates(latitude: unknown, longitude: unknown) {
  return finite(latitude) &&
    Math.abs(latitude) <= 90 &&
    finite(longitude) &&
    Math.abs(longitude) <= 180
    ? { latitude, longitude }
    : null;
}

export function plannerHref(
  location: Location,
  method: string,
  school: string,
  hijri = false,
) {
  const query = new URLSearchParams({ method, school });
  if (hijri) query.set("view", "hijri-monthly");
  if (location.city && location.country) {
    query.set("city", location.city);
    query.set("country", location.country);
    if (location.cityId !== undefined)
      query.set("cityId", String(location.cityId));
  } else if (location.kind === "coordinates") {
    query.set("location", "device");
  }
  return "/prayer-times?" + query + "#timetable";
}

export function rememberPlannerDevice(location: Location) {
  if (location.kind !== "coordinates" || location.city) return;
  try {
    sessionStorage.setItem(
      plannerDeviceKey,
      JSON.stringify({
        latitude: location.latitude,
        longitude: location.longitude,
      }),
    );
  } catch {
    // The planner can prompt for a new selection when storage is unavailable.
  }
}

export function readPlannerDevice(): string {
  try {
    return sessionStorage.getItem(plannerDeviceKey) ?? "";
  } catch {
    return "";
  }
}

export function decodePlannerDevice(value: string): Location | null {
  try {
    const { latitude, longitude } = record(JSON.parse(value));
    const point = coordinates(latitude, longitude);
    return point && { kind: "coordinates", ...point };
  } catch {
    return null;
  }
}

export function decodePlannerLocation(
  city: string | undefined,
  country: string | undefined,
  id?: string,
): Location | null {
  if (
    !city?.trim() ||
    city.length > 180 ||
    !country ||
    !/^[A-Z]{2}$/.test(country)
  )
    return null;
  if (id === undefined) return { kind: "city", city, country };
  const cityId = Number(id);
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(cityId) || cityId < 1)
    return null;
  return { kind: "city", city, country, cityId };
}
