/** Original TypeScript implementation of published solar-coordinate mathematics. */
export const ASTRONOMY_VERSION = "1.0.0-candidate.2";
export const SUNRISE_ALTITUDE = -0.833;
const DAY_MS = 86_400_000;
const MINUTE_MS = 60_000;
const DEG = Math.PI / 180;
const J2000 = 2451545;
const UNIX_JD = 2440587.5;

export type CivilDate = Readonly<{ year: number; month: number; day: number }>;
export type GeoPoint = Readonly<{ latitude: number; longitude: number }>;
export type SolarCoordinates = Readonly<{
  declination: number;
  rightAscension: number;
  equationOfTimeMinutes: number;
  eclipticLongitude: number;
  distanceAu: number;
}>;
export type SolarEvent =
  | { status: "calculated"; epochMs: number }
  | {
      status: "unavailable";
      reason: "no-crossing-in-window" | "grazing-event";
    };
export type SolarDay = Readonly<{
  transit: number;
  start: number;
  end: number;
  sunrise: SolarEvent;
  sunset: SolarEvent;
}>;

export function normalizeDegrees(value: number): number {
  if (!Number.isFinite(value)) throw new RangeError("Non-finite angle");
  return ((value % 360) + 360) % 360;
}

export function signedDegrees(value: number): number {
  return normalizeDegrees(value + 180) - 180;
}

function sin(degrees: number): number {
  return Math.sin(degrees * DEG);
}

function cos(degrees: number): number {
  return Math.cos(degrees * DEG);
}

function asin(value: number): number {
  return Math.asin(Math.max(-1, Math.min(1, value))) / DEG;
}

export function dateToUtcMidnight(date: CivilDate): number {
  const { year, month, day } = date;
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 1800 ||
    year > 2100 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    throw new RangeError("Date outside supported Gregorian range (1800–2100)");
  }
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    throw new RangeError("Invalid Gregorian date");
  }
  return ms;
}

export function julianDay(epochMs: number): number {
  if (!Number.isFinite(epochMs)) throw new RangeError("Invalid UTC instant");
  return UNIX_JD + epochMs / DAY_MS;
}

export function solarCoordinates(epochMs: number): SolarCoordinates {
  const jd = julianDay(epochMs);
  // A small margin permits adjacent solar days at supported date boundaries.
  if (jd < 2378493.5 || jd > 2488436.5) {
    throw new RangeError("Solar instant outside supported model range");
  }
  const days = jd - J2000;
  const anomaly = normalizeDegrees(357.529 + 0.98560028 * days);
  const meanLongitude = normalizeDegrees(280.459 + 0.98564736 * days);
  const longitude = normalizeDegrees(
    meanLongitude + 1.915 * sin(anomaly) + 0.02 * sin(2 * anomaly),
  );
  const obliquity = 23.439 - 0.00000036 * days;
  const rightAscension = normalizeDegrees(
    Math.atan2(cos(obliquity) * sin(longitude), cos(longitude)) / DEG,
  );
  return {
    declination: asin(sin(obliquity) * sin(longitude)),
    rightAscension,
    equationOfTimeMinutes: 4 * signedDegrees(meanLongitude - rightAscension),
    eclipticLongitude: longitude,
    distanceAu: 1.00014 - 0.01671 * cos(anomaly) - 0.00014 * cos(2 * anomaly),
  };
}

function validatePoint(point: GeoPoint): void {
  if (
    !Number.isFinite(point.latitude) ||
    !Number.isFinite(point.longitude) ||
    Math.abs(point.latitude) > 90 ||
    Math.abs(point.longitude) > 180
  ) {
    throw new RangeError("Invalid geographic coordinates");
  }
}

function utcMinutes(epochMs: number): number {
  return (((epochMs % DAY_MS) + DAY_MS) % DAY_MS) / MINUTE_MS;
}

export function solarHourAngle(epochMs: number, point: GeoPoint): number {
  validatePoint(point);
  return signedDegrees(
    (utcMinutes(epochMs) + solarCoordinates(epochMs).equationOfTimeMinutes) /
      4 +
      point.longitude -
      180,
  );
}

export function solarAltitude(epochMs: number, point: GeoPoint): number {
  validatePoint(point);
  const sun = solarCoordinates(epochMs);
  const angle = signedDegrees(
    (utcMinutes(epochMs) + sun.equationOfTimeMinutes) / 4 +
      point.longitude -
      180,
  );
  return asin(
    sin(point.latitude) * sin(sun.declination) +
      cos(point.latitude) * cos(sun.declination) * cos(angle),
  );
}

/** Upper meridian transit for the longitude-based mean solar date, not a civil timezone. */
function transitForMidnight(midnight: number, longitude: number): number {
  const meanNoon = midnight + (720 - 4 * longitude) * MINUTE_MS;
  let instant = meanNoon;
  for (let i = 0; i < 8; i++) {
    const next =
      meanNoon - solarCoordinates(instant).equationOfTimeMinutes * MINUTE_MS;
    if (Math.abs(next - instant) < 1) return next;
    instant = next;
  }
  return instant;
}

export function solarTransit(date: CivilDate, point: GeoPoint): number {
  validatePoint(point);
  return Math.round(
    transitForMidnight(dateToUtcMidnight(date), point.longitude),
  );
}

function extremum(
  value: (time: number) => number,
  left: number,
  right: number,
  maximum: boolean,
): number {
  for (let i = 0; i < 35; i++) {
    const first = left + (right - left) / 3;
    const second = right - (right - left) / 3;
    if (value(first) < value(second) === maximum) left = first;
    else right = second;
  }
  return (left + right) / 2;
}

/** Locate an oriented geometric altitude crossing within an explicit UTC interval. */
export function altitudeCrossing(
  point: GeoPoint,
  altitude: number,
  start: number,
  end: number,
  direction: "rising" | "setting",
): SolarEvent {
  validatePoint(point);
  if (
    !Number.isFinite(altitude) ||
    altitude <= -90 ||
    altitude >= 90 ||
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= start ||
    end - start > 2 * DAY_MS ||
    (direction !== "rising" && direction !== "setting")
  ) {
    throw new RangeError("Invalid crossing search");
  }
  const f = (ms: number) => solarAltitude(ms, point) - altitude;
  const samples: { t: number; v: number }[] = [];
  const steps = Math.ceil((end - start) / (10 * MINUTE_MS));
  // Sample just outside the window to bracket extrema close to its boundaries.
  for (let i = -1; i <= steps + 1; i++) {
    const t = start + ((end - start) * i) / steps;
    samples.push({ t, v: f(t) });
  }
  // Refine sampled extrema to detect narrow crossings near polar/tangent cases.
  const extra: { t: number; v: number }[] = [];
  for (let i = 1; i + 1 < samples.length; i++) {
    const a = samples[i - 1]!;
    const b = samples[i]!;
    const c = samples[i + 1]!;
    const max = b.v > a.v && b.v > c.v;
    const min = b.v < a.v && b.v < c.v;
    if (max || min) {
      const t = extremum(f, a.t, c.t, max);
      if (t > start && t < end) extra.push({ t, v: f(t) });
    }
  }
  const points = samples
    .filter((sample) => sample.t >= start && sample.t <= end)
    .concat(extra)
    .sort((a, b) => a.t - b.t);
  const oriented = direction === "rising" ? 1 : -1;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    if (a.v * oriented <= 0 && b.v * oriented >= 0 && a.v !== b.v) {
      let lo = a.t;
      let hi = b.t;
      while (hi - lo > 10) {
        const mid = (lo + hi) / 2;
        if (f(mid) * oriented < 0) lo = mid;
        else hi = mid;
      }
      const root = (lo + hi) / 2;
      // A tangent touch is not a rise/set. Validate direction around the root.
      if (f(root - 1000) * oriented < 0 && f(root + 1000) * oriented > 0) {
        return { status: "calculated", epochMs: Math.round(root) };
      }
    }
  }
  return {
    status: "unavailable",
    reason: points.some((p) => Math.abs(p.v) < 0.00001)
      ? "grazing-event"
      : "no-crossing-in-window",
  };
}

/** Solar day centered on upper transit. This is intentionally not an IANA civil day. */
export function calculateSolarDay(date: CivilDate, point: GeoPoint): SolarDay {
  validatePoint(point);
  const midnight = dateToUtcMidnight(date);
  const transit = transitForMidnight(midnight, point.longitude);
  const previous = transitForMidnight(midnight - DAY_MS, point.longitude);
  const following = transitForMidnight(midnight + DAY_MS, point.longitude);
  const start = (previous + transit) / 2;
  const end = (transit + following) / 2;
  return {
    transit: Math.round(transit),
    start: Math.round(start),
    end: Math.round(end),
    sunrise: altitudeCrossing(
      point,
      SUNRISE_ALTITUDE,
      start,
      transit,
      "rising",
    ),
    sunset: altitudeCrossing(point, SUNRISE_ALTITUDE, transit, end, "setting"),
  };
}
