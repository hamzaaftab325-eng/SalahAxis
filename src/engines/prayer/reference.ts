/**
 * Provisional AlAdhan compatibility profile.
 * Keep native astronomical and religious conventions independent.
 * Numerical hypotheses below must pass held-out reference comparisons
 * before a public compatibility endpoint may be enabled.
 */
import {
  calculatePrayerDay,
  FIELDS,
  type Event,
  type Field,
  type Options,
  type TuneField,
} from "./index";
import type { CivilDate, GeoPoint } from "../astronomy";
import { approximateReferenceAsr, approximateEvening } from "./approximation";
import { resolveMethod } from "./methods";
import { referenceSeasonalMinutes } from "./seasonal";

const DAY = 86_400_000;
const MIN = 60_000;
const time = (event: Event): number | null =>
  event.status === "calculated" ? event.epochMs : null;

// Candidate method-level adjustments inferred from the first multi-method
// reference run and cross-checked against published method descriptions.
// These are not assertions about official local authority timetables.
const provisionalOffsets: Partial<
  Record<number, Partial<Record<Field, number>>>
> = {
  13: { Sunrise: -7, Dhuhr: 5, Asr: 4, Sunset: 7, Maghrib: 7 },
  15: { Dhuhr: -5, Maghrib: -3 },
  16: { Dhuhr: 3, Sunset: 3, Maghrib: 3 },
  21: { Dhuhr: 5, Maghrib: 5 },
  22: { Dhuhr: 5 },
};

export function calculateReferencePrayerDay(
  date: CivilDate,
  point: GeoPoint,
  options: Options,
  referenceTimezone = "UTC",
) {
  const midnightMode = options.midnight ?? 0;
  const native = calculatePrayerDay(date, point, {
    ...options,
    midnight: midnightMode,
  });
  const raw = { ...native.raw };
  const sunset = time(raw.Sunset);
  const sunrise = time(raw.Sunrise);
  const method = resolveMethod(options.method, options.custom);
  const sampledRise =
    sunrise === null
      ? null
      : time(approximateEvening(date, point, 6, () => -0.833, -1));
  const sampledSet =
    sunset === null
      ? null
      : time(approximateEvening(date, point, 18, () => -0.833));
  // Reference experiment: separate the shadow and event solar samples.
  // Native continuous shadow calculations remain unchanged.
  const sampledAsr = approximateReferenceAsr(date, point, options.school ?? 0);
  if (raw.Asr.status === "calculated" && sampledAsr.status === "calculated")
    raw.Asr = sampledAsr;
  if (
    !method.seasonal &&
    "angle" in method.isha &&
    raw.Isha.status === "calculated" &&
    raw.Isha.basis === "solar-angle"
  ) {
    const angle = method.isha.angle;
    const sampledIsha = approximateEvening(date, point, 18, () => -angle);
    if (sampledIsha.status === "calculated") raw.Isha = sampledIsha;
  }
  // Hypothesis from live reference observations: the seasonal profile
  // uses the empirical interval directly below 55 degrees. This differs
  // from the published native angle/interval comparison.
  if (method.seasonal && Math.abs(point.latitude) < 55) {
    if (sunrise !== null) {
      const anchor = sampledRise ?? sunrise;
      const epochMs = Math.round(
        anchor -
          referenceSeasonalMinutes(
            date,
            point.latitude,
            "dawn",
            referenceTimezone,
          ) *
            MIN,
      );
      raw.Fajr = {
        status: "calculated",
        epochMs,
        basis: "reference-seasonal-interval-provisional",
      };
      raw.Imsak = {
        status: "calculated",
        epochMs: epochMs - (options.imsakMinutes ?? 10) * MIN,
        basis: "before-fajr",
      };
    }
    if (sunset !== null) {
      const anchor = sampledSet ?? sunset;
      raw.Isha = {
        status: "calculated",
        epochMs: Math.round(
          anchor +
            referenceSeasonalMinutes(
              date,
              point.latitude,
              options.shafaq ?? "general",
              referenceTimezone,
            ) *
              MIN,
        ),
        basis: "reference-seasonal-interval-provisional",
      };
    }
  }
  const fajr = time(raw.Fajr);
  // Reference hypothesis: the same civil day's morning is reused
  // as the following morning for night subdivisions. Native mode
  // deliberately continues to use actual adjacent solar days.
  const nightSunset = midnightMode === 0 ? (sampledSet ?? sunset) : sunset;
  const nightSunrise = sampledRise ?? sunrise;
  const boundary = (morning: number | null, fraction: number): Event => {
    if (
      nightSunset === null ||
      morning === null ||
      morning + DAY <= nightSunset
    )
      return { status: "unavailable", reason: "night-boundary-unavailable" };
    return {
      status: "calculated",
      epochMs: Math.round(
        nightSunset + (morning + DAY - nightSunset) * fraction,
      ),
      basis: "reference-night-convention-provisional",
    };
  };
  raw.Midnight = boundary(midnightMode === 1 ? fajr : nightSunrise, 0.5);
  const nightEnd = midnightMode === 1 ? fajr : nightSunrise;
  raw.Firstthird = boundary(nightEnd, 1 / 3);
  raw.Lastthird = boundary(nightEnd, 2 / 3);
  const offsets = provisionalOffsets[options.method] ?? {};
  for (const field of FIELDS) {
    const event = raw[field];
    const offset = offsets[field] ?? 0;
    if (event.status === "calculated" && offset !== 0) {
      raw[field] = {
        ...event,
        epochMs: event.epochMs + offset * MIN,
        basis: "reference-method-adjustment-provisional",
      };
    }
  }
  const timings = Object.fromEntries(
    FIELDS.map((field) => {
      const event = raw[field];
      if (event.status !== "calculated") return [field, event];
      const ms =
        event.epochMs + (options.tune?.[field as TuneField] ?? 0) * MIN;
      return [
        field,
        {
          ...event,
          epochMs:
            options.rounding === "none"
              ? ms
              : (options.rounding === "up"
                  ? Math.ceil(ms / MIN)
                  : Math.round(ms / MIN)) * MIN,
        },
      ];
    }),
  ) as Record<Field, Event>;
  return {
    ...native,
    midnightMode,
    raw,
    timings,
    warnings: [...native.warnings, "provisional-reference-conventions"],
  };
}
