/**
 * Independent closed-form solar event approximation for reference research.
 * Evaluate the published solar-position equations at a nominal mean solar
 * hour, rather than solving the continuous altitude crossing iteratively.
 * See https://praytimes.org/docs/calculation and USNO solar approximations.
 */
import {
  dateToUtcMidnight,
  solarCoordinates,
  type CivilDate,
  type GeoPoint,
} from "../astronomy";
import { asrAltitude, type Event } from "./index";

const RAD = Math.PI / 180;
const MIN = 60_000;

export function approximateEvening(
  date: CivilDate,
  point: GeoPoint,
  nominalHour: number,
  altitudeForDeclination: (declination: number) => number,
  direction: -1 | 1 = 1,
): Event {
  const meanMidnight = dateToUtcMidnight(date) - point.longitude * 4 * MIN;
  const sun = solarCoordinates(meanMidnight + nominalHour * 60 * MIN);
  const altitude = altitudeForDeclination(sun.declination);
  const lat = point.latitude * RAD;
  const dec = sun.declination * RAD;
  const denominator = Math.cos(lat) * Math.cos(dec);
  const cosine =
    (Math.sin(altitude * RAD) - Math.sin(lat) * Math.sin(dec)) / denominator;
  if (
    !Number.isFinite(cosine) ||
    Math.abs(denominator) < 1e-12 ||
    Math.abs(cosine) >= 1
  ) {
    return {
      status: "unavailable",
      reason: "approximate-crossing-unavailable",
    };
  }
  const hourAngle = Math.acos(cosine) / RAD;
  return {
    status: "calculated",
    epochMs: Math.round(
      meanMidnight +
        (720 - sun.equationOfTimeMinutes + direction * 4 * hourAngle) * MIN,
    ),
    basis: "reference-fixed-solar-sample-provisional",
  };
}

export function approximateAsr(
  date: CivilDate,
  point: GeoPoint,
  school: 0 | 1,
): Event {
  return approximateEvening(date, point, 13, (declination) =>
    asrAltitude(point.latitude, declination, school),
  );
}

/**
 * Provisional reference snapshot, NOT the physical Asr solver.
 * Historical upstream implementations sample shadow declination separately
 * from the event hour. A fixed next-day 06:00 UTC snapshot is the candidate
 * calibrated on the initial reference matrix; it must pass unseen dates.
 * Never depend on the wall clock of the running server.
 */
export function approximateReferenceAsr(
  date: CivilDate,
  point: GeoPoint,
  school: 0 | 1,
  shadowSampleHour = 30,
): Event {
  if (!Number.isFinite(shadowSampleHour))
    throw new RangeError("Invalid shadow sample");
  const shadow = solarCoordinates(
    dateToUtcMidnight(date) + shadowSampleHour * 60 * MIN,
  );
  return approximateEvening(date, point, 13, () =>
    asrAltitude(point.latitude, shadow.declination, school),
  );
}
