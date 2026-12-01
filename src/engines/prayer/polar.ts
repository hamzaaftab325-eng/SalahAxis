/**
 * Explicit, opt-in high latitude estimate. Never replaces real horizon events.
 * Moonsighting.com describes a 60-degree reference latitude for excessive or
 * missing daylight intervals. The full surrogate schedule is returned
 * separately so callers cannot confuse it with local astronomical events.
 * This is a SalahAxis estimation policy, not an authority-certified timetable.
 * Source: https://www.moonsighting.com/how-we.html
 */
import { calculatePrayerDay, type Options } from "./index";
import { calculateSolarDay, type CivilDate, type GeoPoint } from "../astronomy";

export function seasonalPolarEstimate(
  date: CivilDate,
  point: GeoPoint,
  options: Options,
) {
  if (options.method !== 15)
    throw new RangeError("This estimation policy is specific to method 15");
  const local = calculatePrayerDay(date, point, options);
  const day = calculateSolarDay(date, point);
  const hours =
    day.sunrise.status === "calculated" && day.sunset.status === "calculated"
      ? (day.sunset.epochMs - day.sunrise.epochMs) / 3_600_000
      : null;
  if (
    Math.abs(point.latitude) <= 60 ||
    (hours !== null && hours >= 6 && hours <= 18)
  ) {
    return { local, estimate: null };
  }
  const referencePoint = {
    latitude: Math.sign(point.latitude) * 60,
    longitude: point.longitude,
  };
  const schedule = calculatePrayerDay(date, referencePoint, options);
  return {
    local,
    estimate: {
      status: "estimated" as const,
      policy: "reference-latitude-60" as const,
      referencePoint,
      schedule,
      notice:
        "Estimated at a reference latitude; not local sunrise or sunset. Follow your local masjid's guidance.",
    },
  };
}
