export const QIBLA_VERSION = "0.6.0-candidate.1";
export const KAABA = Object.freeze({
  latitude: 21.4225,
  longitude: 39.8262,
});
export const QIBLA_MODEL = "spherical-great-circle" as const;
const RAD = Math.PI / 180;
// At submillimetre angular separations, the bearing is ill-conditioned.
const EPSILON = 1e-10;

export type QiblaPoint = Readonly<{ latitude: number; longitude: number }>;
export type QiblaResult =
  | {
      status: "calculated";
      direction: number;
      northReference: "true";
      model: typeof QIBLA_MODEL;
      version: string;
    }
  | {
      status: "unavailable";
      reason: "coincident" | "antipodal" | "geographic-pole";
    };

/** Initial shortest great-circle bearing, not a magnetic or device heading. */
export function calculateQibla(point: QiblaPoint): QiblaResult {
  if (
    !point ||
    !Number.isFinite(point.latitude) ||
    !Number.isFinite(point.longitude) ||
    Math.abs(point.latitude) > 90 ||
    Math.abs(point.longitude) > 180
  )
    throw new RangeError("Invalid Qibla coordinates");

  const latitude = point.latitude * RAD;
  const target = KAABA.latitude * RAD;
  const delta = (KAABA.longitude - point.longitude) * RAD;
  const cosLatitude = Math.cos(latitude);
  if (Math.abs(cosLatitude) <= EPSILON)
    return { status: "unavailable", reason: "geographic-pole" };

  // Components of the target's projection onto the local tangent plane.
  const east = Math.cos(target) * Math.sin(delta);
  const north =
    cosLatitude * Math.sin(target) -
    Math.sin(latitude) * Math.cos(target) * Math.cos(delta);
  if (Math.hypot(east, north) <= EPSILON) {
    const dot =
      Math.sin(latitude) * Math.sin(target) +
      cosLatitude * Math.cos(target) * Math.cos(delta);
    return {
      status: "unavailable",
      reason: dot >= 0 ? "coincident" : "antipodal",
    };
  }
  const angle = Math.atan2(east, north) / RAD;
  const direction = ((angle % 360) + 360) % 360;
  return {
    status: "calculated",
    direction,
    northReference: "true",
    model: QIBLA_MODEL,
    version: QIBLA_VERSION,
  };
}
