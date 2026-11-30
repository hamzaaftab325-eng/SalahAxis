/**
 * Research-only mathematical model of degenerate reference horizon values.
 * A clamped hour angle is a boundary marker, NOT a physical solar crossing.
 * No output from this module may be used as an actual prayer event.
 */
import {
  calculateSolarDay,
  dateToUtcMidnight,
  solarCoordinates,
  type CivilDate,
  type GeoPoint,
} from "../astronomy";
import { resolveMethod } from "./methods";
import type { Field, Options } from "./index";
import { seasonalMinutes } from "./seasonal";

const RAD = Math.PI / 180;
const MIN = 60_000;
const DAY = 86_400_000;

type Projection = {
  status: "reference-projection";
  epochMs: number;
  reason: "clamped-hour-angle-research";
};

export function projectPolarReference(
  date: CivilDate,
  point: GeoPoint,
  options: Options,
): Partial<Record<Field, Projection>> | null {
  const local = calculateSolarDay(date, point);
  if (
    local.sunrise.status === "calculated" &&
    local.sunset.status === "calculated"
  )
    return null;
  if (Math.abs(point.latitude) >= 90) return null;
  const method = resolveMethod(options.method, options.custom);
  const base = dateToUtcMidnight(date) - point.longitude * 4 * MIN;
  const latitude = point.latitude * RAD;
  const sample = (
    hour: number,
    direction: -1 | 0 | 1,
    altitude: (declination: number) => number,
  ) => {
    const sun = solarCoordinates(base + hour * 60 * MIN);
    const dec = sun.declination * RAD;
    const cosine =
      (Math.sin(altitude(sun.declination) * RAD) -
        Math.sin(latitude) * Math.sin(dec)) /
      (Math.cos(latitude) * Math.cos(dec));
    const angle = Math.acos(Math.max(-1, Math.min(1, cosine))) / RAD;
    return (
      base + (720 - sun.equationOfTimeMinutes + direction * 4 * angle) * MIN
    );
  };
  const rise = sample(6, -1, () => -0.833);
  const set = sample(18, 1, () => -0.833);
  const noon = sample(12, 0, () => 0);
  const asr = sample(13, 1, (declination) => {
    const z = Math.abs(point.latitude - declination) * RAD;
    return Math.atan(1 / (1 + (options.school ?? 0) + Math.tan(z))) / RAD;
  });
  const wrap = (value: number) => ((value % DAY) + DAY) % DAY;
  const night = wrap(rise - set);
  // A pair of coincident boundary clocks represents a degenerate interval.
  // The reference appears to use a full day for its derived night divisions.
  const degenerateNight = night < MIN || DAY - night < MIN;
  const duration = degenerateNight ? DAY : night;
  const cap = (angle: number) =>
    options.highLatitude === 1
      ? 0.5
      : options.highLatitude === 2
        ? 1 / 7
        : angle / 60;
  let fajr = sample(5, -1, () => -method.fajr);
  const ishaRule = method.isha;
  let isha =
    "angle" in ishaRule
      ? sample(18, 1, () => -ishaRule.angle)
      : set + ishaRule.minutes * MIN;
  if (method.seasonal) {
    // Research hypothesis: reference clocks use rounded horizon anchors
    // and extrapolate the linear seasonal coefficients beyond 60 degrees.
    // This is not the committee's endorsed extreme-latitude policy.
    const interval = (mode: Parameters<typeof seasonalMinutes>[2]) => {
      const value = seasonalMinutes(date, point.latitude, mode);
      const baseline = seasonalMinutes(date, 0, mode);
      const scale = Math.max(1, Math.abs(point.latitude) / 60);
      return baseline + (value - baseline) * scale;
    };
    fajr = (Math.round(rise / MIN) - interval("dawn")) * MIN;
    isha =
      (Math.round(set / MIN) + interval(options.shafaq ?? "general")) * MIN;
  } else if (!degenerateNight) {
    fajr = Math.max(fajr, rise - duration * cap(method.fajr));
    if ("angle" in method.isha)
      isha = Math.min(isha, set + duration * cap(method.isha.angle));
  }
  const nightLength =
    options.midnight === 1 ? wrap(fajr - set) || DAY : duration;
  const raw: Record<Field, number> = {
    Fajr: fajr,
    Sunrise: rise,
    Dhuhr: noon,
    Asr: asr,
    Sunset: set,
    Maghrib: set,
    Isha: isha,
    Imsak: fajr - (options.imsakMinutes ?? 10) * MIN,
    Midnight: set + nightLength / 2,
    Firstthird: set + nightLength / 3,
    Lastthird: set + (2 * nightLength) / 3,
  };
  const result: Partial<Record<Field, Projection>> = {};
  for (const field of Object.keys(raw) as Field[]) {
    const value = raw[field];
    if (Number.isFinite(value))
      result[field] = {
        status: "reference-projection",
        epochMs: Math.round(value / MIN) * MIN,
        reason: "clamped-hour-angle-research",
      };
  }
  return result;
}
