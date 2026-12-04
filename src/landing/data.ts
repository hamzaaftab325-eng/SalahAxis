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

const requestTimeout = 8000;

export async function loadDaily(
  location: Location,
  method: string,
  school: string,
  signal: AbortSignal,
): Promise<Omit<Dashboard, "next">> {
  const suffix = location.kind === "city" ? "ByCity" : "";
  const query = queryFor(location, method, school);
  const bounded = AbortSignal.any([
    signal,
    AbortSignal.timeout(requestTimeout),
  ]);
  const requestDay = async (date: Civil) => {
    const path = "/v1/timings" + suffix + "/" + iso(date) + "?" + query;
    const result = await requestPrayerJson(path, bounded);
    const data = record(result.body);
    if (!result.ok || data.status !== "calculated")
      throw Error("Prayer times unavailable");
    return { path, data, raw: result.body };
  };

  // Resolve the timezone from the daily endpoint itself so countdown outages
  // cannot prevent the schedule from loading.
  const seedDate = dateInZone(Date.now(), "UTC");
  const seed = await requestDay(seedDate);
  const place = record(record(seed.data.metadata).location);
  const coords = record(place.coordinates);
  if (
    typeof place.timeZone !== "string" ||
    !finite(coords.latitude) ||
    !finite(coords.longitude)
  )
    throw Error("Location unavailable");
  const date = dateInZone(Date.now(), place.timeZone);
  const { path, data, raw } =
    iso(date) === iso(seedDate) ? seed : await requestDay(date);
  const returnedDate = civil(data.date);
  if (
    !returnedDate ||
    iso(returnedDate) !== iso(dateInZone(Date.now(), place.timeZone))
  )
    throw Error("Local date changed during calculation");
  const rawTimings = record(data.timings);
  const timings = Object.fromEntries(
    fields.map((name) => [name, event(rawTimings[name])]),
  ) as Dashboard["timings"];
  return {
    date: returnedDate,
    hijri: civil(record(data.hijri).date),
    zone: place.timeZone,
    coordinates: { latitude: coords.latitude, longitude: coords.longitude },
    timings,
    path,
    raw,
  };
}

export async function loadNext(
  location: Location,
  method: string,
  school: string,
  signal: AbortSignal,
): Promise<Dashboard["next"]> {
  const suffix = location.kind === "city" ? "ByCity" : "";
  const result = await requestPrayerJson(
    "/v1/nextPrayer" + suffix + "?" + queryFor(location, method, school),
    AbortSignal.any([signal, AbortSignal.timeout(requestTimeout)]),
  );
  const upcoming = record(result.body);
  const nextEvent = event(upcoming.event);
  const nextName = prayers.find((p) => p === upcoming.prayer);
  if (!result.ok || upcoming.status !== "calculated" || !nextEvent || !nextName)
    throw Error("Next prayer unavailable");
  return { prayer: nextName, event: nextEvent };
}
