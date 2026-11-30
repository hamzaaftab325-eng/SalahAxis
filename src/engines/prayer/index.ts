import {
  altitudeCrossing,
  calculateSolarDay,
  dateToUtcMidnight,
  solarCoordinates,
  type CivilDate,
  type GeoPoint,
  type SolarDay,
  type SolarEvent,
} from "../astronomy";
import { resolveMethod, type CustomMethod, type Twilight } from "./methods";
import { seasonalMinutes, type Shafaq } from "./seasonal";
export { METHOD_IDS, resolveMethod } from "./methods";
export const PRAYER_VERSION = "0.3.0-candidate.4";
import {
  timingFields as FIELDS,
  tuneOrder as TUNE_ORDER,
  type TimingField as Field,
  type TuneField,
} from "../../domain/prayer-contract";
export { FIELDS, TUNE_ORDER };
export type { Field, TuneField };
export type Event =
  | { status: "calculated"; epochMs: number; basis: string }
  | { status: "unavailable"; reason: string };
export type Options = Readonly<{
  method: number;
  custom?: CustomMethod;
  school?: 0 | 1;
  highLatitude?: 1 | 2 | 3;
  midnight?: 0 | 1;
  shafaq?: Shafaq;
  ramadan?: boolean;
  imsakMinutes?: number;
  tune?: Partial<Record<TuneField, number>>;
  rounding?: "nearest" | "up" | "none";
}>;
const MIN = 60000,
  DAY = 86400000;
const unavailable = (reason: string): Event => ({
  status: "unavailable",
  reason,
});
const at = (epochMs: number, basis: string): Event => ({
  status: "calculated",
  epochMs: Math.round(epochMs),
  basis,
});
const fromSolar = (event: SolarEvent, basis: string): Event =>
  event.status === "calculated"
    ? at(event.epochMs, basis)
    : unavailable(event.reason);
const time = (event: SolarEvent | Event): number | null =>
  event.status === "calculated" ? event.epochMs : null;
function plus(event: Event, minutes: number, basis: string): Event {
  return event.status === "calculated"
    ? at(event.epochMs + minutes * MIN, basis)
    : event;
}
function dateAt(ms: number): CivilDate {
  const d = new Date(ms);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}
function fraction(mode: 1 | 2 | 3, angle: number): number {
  return mode === 1 ? 0.5 : mode === 2 ? 1 / 7 : angle / 60;
}
function twilight(
  point: GeoPoint,
  day: SolarDay,
  rule: Twilight,
  sunset: Event,
): Event {
  return "minutes" in rule
    ? plus(sunset, rule.minutes, "fixed-interval")
    : fromSolar(
        altitudeCrossing(point, -rule.angle, day.transit, day.end, "setting"),
        "solar-angle",
      );
}
function bounded(
  raw: Event,
  limit: number | null,
  morning: boolean,
  basis: string,
): Event {
  if (limit === null) return raw;
  if (
    raw.status === "unavailable" ||
    (morning ? raw.epochMs < limit : raw.epochMs > limit)
  )
    return at(limit, basis);
  return raw;
}
export function asrAltitude(
  latitude: number,
  declination: number,
  school: 0 | 1,
): number {
  if (
    !Number.isFinite(latitude) ||
    Math.abs(latitude) > 90 ||
    !Number.isFinite(declination) ||
    Math.abs(declination) > 90 ||
    ![0, 1].includes(school)
  )
    throw new RangeError("Invalid Asr inputs");
  const z = (Math.abs(latitude - declination) * Math.PI) / 180;
  if (z >= Math.PI / 2) return NaN; // no above-horizon noon shadow
  return (Math.atan(1 / (1 + school + Math.tan(z))) * 180) / Math.PI;
}
/** Longitude-based solar date; timezone/civil-day resolution belongs to Phase 04. */
export function calculatePrayerDay(
  date: CivilDate,
  point: GeoPoint,
  options: Options,
) {
  const midnight = dateToUtcMidnight(date);
  if (midnight <= Date.UTC(1800, 0, 1) || midnight >= Date.UTC(2100, 11, 31))
    throw new RangeError("Adjacent solar days outside supported range");
  const method = resolveMethod(options.method, options.custom);
  const school = options.school ?? 0,
    high = options.highLatitude ?? 3,
    mode = options.midnight ?? method.midnight,
    shafaq = options.shafaq ?? "general",
    rounding = options.rounding ?? "nearest",
    imsak = options.imsakMinutes ?? 10;
  if (
    ![0, 1].includes(school) ||
    ![1, 2, 3].includes(high) ||
    ![0, 1].includes(mode) ||
    !["general", "ahmer", "abyad"].includes(shafaq) ||
    !["nearest", "up", "none"].includes(rounding) ||
    !Number.isInteger(imsak) ||
    imsak < 0 ||
    imsak > 120 ||
    (options.ramadan !== undefined && typeof options.ramadan !== "boolean")
  )
    throw new RangeError("Invalid prayer options");
  for (const [k, v] of Object.entries(options.tune ?? {}))
    if (
      !TUNE_ORDER.includes(k as TuneField) ||
      !Number.isInteger(v) ||
      Math.abs(v) > 120
    )
      throw new RangeError("Invalid tune offset");
  const prev = calculateSolarDay(dateAt(midnight - DAY), point),
    day = calculateSolarDay(date, point),
    nextDate = dateAt(midnight + DAY),
    next = calculateSolarDay(nextDate, point);
  const seasonal = method.seasonal === true;
  const before = time(prev.sunset),
    rise = time(day.sunrise),
    set = time(day.sunset),
    nextRise = time(next.sunrise);
  const priorNight =
    before !== null && rise !== null && rise > before ? rise - before : null;
  const followingNight =
    set !== null && nextRise !== null && nextRise > set ? nextRise - set : null;
  const dawn = (d: SolarDay, dt: CivilDate, night: number | null): Event => {
    const r = time(d.sunrise);
    if (r === null && seasonal)
      return unavailable("seasonal-sunrise-anchor-unavailable");
    let e = fromSolar(
      altitudeCrossing(point, -method.fajr, d.start, d.transit, "rising"),
      "solar-angle",
    );
    if (seasonal && r !== null)
      e = bounded(
        e,
        r - seasonalMinutes(dt, point.latitude, "dawn") * MIN,
        true,
        "seasonal-twilight",
      );
    const cap =
      seasonal && Math.abs(point.latitude) >= 55
        ? 1 / 7
        : fraction(high, method.fajr);
    if (night !== null && r !== null)
      e = bounded(e, r - night * cap, true, "high-latitude-adjustment");
    return e;
  };
  const fajr = dawn(day, date, priorNight),
    followingFajr = dawn(next, nextDate, followingNight);
  const sunset = fromSolar(day.sunset, "solar-horizon"),
    sunrise = fromSolar(day.sunrise, "solar-horizon");
  const maghrib =
    set === null
      ? unavailable("sunset-unavailable")
      : twilight(point, day, method.maghrib, sunset);
  let isha: Event;
  if ("minutes" in method.isha) {
    // Native policy: interval starts from untuned Maghrib. Ramadan flag is explicit.
    isha = plus(
      maghrib,
      method.id === 4 && options.ramadan === true ? 120 : method.isha.minutes,
      "fixed-interval",
    );
  } else if (set === null && seasonal) {
    isha = unavailable("seasonal-sunset-anchor-unavailable");
  } else {
    isha = twilight(point, day, method.isha, sunset);
    if (seasonal && set !== null)
      isha = bounded(
        isha,
        set + seasonalMinutes(date, point.latitude, shafaq) * MIN,
        false,
        "seasonal-twilight",
      );
    if (followingNight !== null && set !== null)
      isha = bounded(
        isha,
        set +
          followingNight *
            (seasonal && Math.abs(point.latitude) >= 55
              ? 1 / 7
              : fraction(high, method.isha.angle)),
        false,
        "high-latitude-adjustment",
      );
  }
  if (
    isha.status === "calculated" &&
    nextRise !== null &&
    isha.epochMs >= nextRise
  )
    isha = unavailable("isha-after-next-sunrise");
  const altitude = asrAltitude(
    point.latitude,
    solarCoordinates(day.transit).declination,
    school,
  );
  const asr = Number.isFinite(altitude)
    ? fromSolar(
        altitudeCrossing(point, altitude, day.transit, day.end, "setting"),
        "shadow-ratio",
      )
    : unavailable("no-noon-shadow");
  const dawnNext = time(followingFajr);
  const boundary = (
    end: number | null,
    portion: number,
    basis: string,
  ): Event =>
    set !== null && end !== null && end > set
      ? at(set + (end - set) * portion, basis)
      : unavailable("night-boundary-unavailable");
  const raw: Record<Field, Event> = {
    Fajr: fajr,
    Sunrise: sunrise,
    Dhuhr: at(day.transit + (seasonal ? 5 * MIN : 0), "solar-transit"),
    Asr: asr,
    Sunset: sunset,
    Maghrib: maghrib,
    Isha: isha,
    Imsak: plus(fajr, -imsak, "before-fajr"),
    Midnight: boundary(mode === 1 ? dawnNext : nextRise, 0.5, "night-midpoint"),
    Firstthird: boundary(dawnNext, 1 / 3, "night-first-third"),
    Lastthird: boundary(dawnNext, 2 / 3, "night-last-third"),
  };
  const timings = Object.fromEntries(
    FIELDS.map((field) => {
      const event = raw[field];
      if (event.status !== "calculated") return [field, event];
      const offset = options.tune?.[field as TuneField] ?? 0;
      const ms = event.epochMs + offset * MIN;
      return [
        field,
        {
          ...event,
          epochMs:
            rounding === "none"
              ? ms
              : (rounding === "up"
                  ? Math.ceil(ms / MIN)
                  : Math.round(ms / MIN)) * MIN,
        },
      ];
    }),
  ) as Record<Field, Event>;
  const warnings = [
    "candidate-not-reference-validated",
    "longitude-based-solar-date",
  ];
  if (method.experimental) warnings.push("experimental-method");
  if (seasonal) warnings.push("seasonal-policy-parity-unverified");
  if (method.id === 4 && options.ramadan === undefined)
    warnings.push("ramadan-status-not-provided");
  if (Object.values(raw).some((e) => e.status === "unavailable"))
    warnings.push("unavailable-solar-events");
  return {
    version: PRAYER_VERSION,
    method: method.id,
    school,
    highLatitude: high,
    midnightMode: mode,
    raw,
    timings,
    warnings,
  };
}
