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
      meanMidnight + (720 - sun.equationOfTimeMinutes + 4 * hourAngle) * MIN,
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
