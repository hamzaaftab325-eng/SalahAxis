import {
  civil,
  dateInZone,
  event,
  finite,
  iso,
  prayers,
  queryFor,
  record,
  requestPrayerJson,
  type Civil,
  type Event,
  type Location,
  type Prayer,
} from "@/product/prayer-data";

export * from "@/product/prayer-data";

export const fields = [
  "Fajr",
  "Sunrise",
  "Dhuhr",
  "Asr",
  "Sunset",
  "Maghrib",
  "Isha",
] as const;

export type Dashboard = {
  date: Civil;
  hijri: Civil | null;
  zone: string;
  coordinates: { latitude: number; longitude: number };
  timings: Record<(typeof fields)[number], Event | null>;
  next: { prayer: Prayer; event: Event } | null;
  path: string;
  raw: unknown;
};

export async function loadDashboard(
  location: Location,
  method: string,
  school: string,
  signal: AbortSignal,
): Promise<Dashboard> {
  const suffix = location.kind === "city" ? "ByCity" : "";
  const query = queryFor(location, method, school);
  const result = await requestPrayerJson(
    "/v1/nextPrayer" + suffix + "?" + query,
    signal,
  );
  const upcoming = record(result.body);
  if (!result.ok || upcoming.status !== "calculated")
    throw Error(String(upcoming.reason ?? "Next prayer unavailable"));
  const place = record(record(upcoming.metadata).location);
  const coords = record(place.coordinates);
  if (
    typeof place.timeZone !== "string" ||
    !finite(coords.latitude) ||
    !finite(coords.longitude)
  )
    throw Error("Location unavailable");
  const asOf =
    typeof upcoming.asOf === "string" ? Date.parse(upcoming.asOf) : NaN;
  if (!Number.isFinite(asOf)) throw Error("Clock unavailable");
  const date = dateInZone(asOf, place.timeZone);
  const path = "/v1/timings" + suffix + "/" + iso(date) + "?" + query;
  const daily = await requestPrayerJson(path, signal);
  const data = record(daily.body);
  if (!daily.ok || data.status !== "calculated")
    throw Error(String(data.reason ?? "Prayer times unavailable"));
  const rawTimings = record(data.timings);
  const timings = Object.fromEntries(
    fields.map((name) => [name, event(rawTimings[name])]),
  ) as Dashboard["timings"];
  const nextEvent = event(upcoming.event);
  const nextName = prayers.find((p) => p === upcoming.prayer);
  return {
    date,
    hijri: civil(record(data.hijri).date),
    zone: place.timeZone,
    coordinates: { latitude: coords.latitude, longitude: coords.longitude },
    timings,
    next: nextEvent && nextName ? { prayer: nextName, event: nextEvent } : null,
    path,
    raw: daily.body,
  };
}
