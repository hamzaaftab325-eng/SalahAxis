export type HeadingMode = "top" | "forward";
export type HeadingSample = { heading: number; source: "webkit" | "absolute" };

export type OrientationSample = Pick<
  DeviceOrientationEvent,
  "alpha" | "beta" | "gamma" | "absolute"
> & {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
};

export function normalizeHeading(angle: number) {
  return ((angle % 360) + 360) % 360;
}

export function shortestRotation(from: number, to: number) {
  return normalizeHeading(to - from + 180) - 180;
}

type Decision =
  | { sample: HeadingSample; reason: "Accepted" }
  | { sample: null; reason: string };

const reject = (reason: string): Decision => ({ sample: null, reason });
const accept = (
  heading: number,
  source: HeadingSample["source"],
): Decision => ({
  sample: { heading: normalizeHeading(heading), source },
  reason: "Accepted",
});
const radians = Math.PI / 180;
const finite = (value: number | null | undefined): value is number =>
  typeof value === "number" && Number.isFinite(value);

/**
 * W3C intrinsic Z-X-Y rotations transform device axes into local east,
 * north and up. Project the selected device vector onto east/north.
 * https://www.w3.org/TR/orientation-event/
 *
 * The projected vector must have meaningful horizontal length; near a
 * vertical axis the azimuth is ill-conditioned. This is not a tilt limit.
 */
export function decideHeading(
  event: OrientationSample,
  screenAngle: number,
  mode: HeadingMode = "top",
): Decision {
  if (!finite(screenAngle) || screenAngle % 90 !== 0)
    return reject("Invalid screen orientation");
  const { alpha, beta, gamma } = event;
  if (
    !finite(beta) ||
    !finite(gamma) ||
    Math.abs(beta) > 180 ||
    Math.abs(gamma) > 90
  )
    return reject("Tilt data missing or invalid");

  // Retain the existing near-flat WebKit scalar behavior. A scalar heading
  // alone does not establish a full absolute 3D reference for other poses.
  if (
    mode === "top" &&
    Math.abs(beta) <= 20 &&
    Math.abs(gamma) <= 20 &&
    finite(event.webkitCompassHeading) &&
    event.webkitCompassHeading >= 0 &&
    event.webkitCompassHeading <= 360 &&
    finite(event.webkitCompassAccuracy) &&
    event.webkitCompassAccuracy >= 0 &&
    event.webkitCompassAccuracy <= 30
  )
    return accept(event.webkitCompassHeading + screenAngle, "webkit");

  if (!event.absolute) {
    if (finite(event.webkitCompassHeading))
      return reject("Absolute 3D orientation required for this pose");
    return reject("Relative orientation only; no north reference");
  }
  if (!finite(alpha) || alpha < 0 || alpha > 360)
    return reject("Absolute heading missing or invalid");

  const a = alpha * radians;
  const b = beta * radians;
  const g = gamma * radians;
  const s = screenAngle * radians;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const cb = Math.cos(b);
  const sb = Math.sin(b);
  const cg = Math.cos(g);
  const sg = Math.sin(g);

  // R = Rz(alpha) Rx(beta) Ry(gamma). Only its east/north rows
  // are needed. The displayed top is (+sin(s), +cos(s), 0).
  // The rear-camera optical axis is (0, 0, -1), independent of screen roll.
  const x = mode === "top" ? Math.sin(s) : 0;
  const y = mode === "top" ? Math.cos(s) : 0;
  const z = mode === "forward" ? -1 : 0;
  const east =
    (ca * cg - sa * sb * sg) * x - sa * cb * y + (ca * sg + sa * sb * cg) * z;
  const north =
    (sa * cg + ca * sb * sg) * x + ca * cb * y + (sa * sg - ca * sb * cg) * z;

  // A 0.2 horizontal projection corresponds to ~11.5° from vertical.
  if (Math.hypot(east, north) < 0.2)
    return reject(
      mode === "top"
        ? "Top edge nearly vertical; choose Point phone forward"
        : "Rear camera points nearly vertically; lower or raise the phone",
    );
  return accept(Math.atan2(east, north) / radians, "absolute");
}

export function readHeading(
  event: OrientationSample,
  screenAngle: number,
  mode: HeadingMode = "top",
): HeadingSample | null {
  return decideHeading(event, screenAngle, mode).sample;
}

export function headingRejection(
  event: OrientationSample,
  screenAngle: number,
  mode: HeadingMode = "top",
): string {
  return decideHeading(event, screenAngle, mode).reason;
}
