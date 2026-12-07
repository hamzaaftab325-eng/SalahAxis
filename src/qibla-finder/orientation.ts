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

/** Only accept near-horizontal, face-up, natural-screen orientation. */
export function readHeading(
  event: OrientationSample,
  screenAngle: number,
): HeadingSample | null {
  if (
    screenAngle !== 0 ||
    event.beta === null ||
    event.gamma === null ||
    !Number.isFinite(event.beta) ||
    !Number.isFinite(event.gamma) ||
    Math.abs(event.beta) > 20 ||
    Math.abs(event.gamma) > 20
  )
    return null;
  const webkit = event.webkitCompassHeading;
  if (
    typeof webkit === "number" &&
    Number.isFinite(webkit) &&
    webkit >= 0 &&
    webkit <= 360
  ) {
    const accuracy = event.webkitCompassAccuracy;
    if (
      typeof accuracy !== "number" ||
      !Number.isFinite(accuracy) ||
      accuracy < 0 ||
      accuracy > 30
    )
      return null;
    return { heading: normalizeHeading(webkit), source: "webkit" };
  }
  if (
    event.absolute &&
    event.alpha !== null &&
    Number.isFinite(event.alpha) &&
    event.alpha >= 0 &&
    event.alpha <= 360
  ) {
    return { heading: normalizeHeading(-event.alpha), source: "absolute" };
  }
  return null;
}

/** Explain the same input policy used by readHeading without inventing north. */
export function headingRejection(
  event: OrientationSample,
  screenAngle: number,
): string {
  if (readHeading(event, screenAngle)) return "Accepted";
  if (screenAngle !== 0) return "Screen orientation is not natural";
  if (
    event.beta === null ||
    event.gamma === null ||
    !Number.isFinite(event.beta) ||
    !Number.isFinite(event.gamma)
  )
    return "Tilt data missing";
  if (Math.abs(event.beta) > 20 || Math.abs(event.gamma) > 20)
    return "Device tilted more than 20 degrees";
  if (typeof event.webkitCompassHeading === "number") {
    return "WebKit compass heading or accuracy is invalid";
  }
  if (!event.absolute) return "Relative orientation only; no north reference";
  return "Absolute heading missing or invalid";
}
