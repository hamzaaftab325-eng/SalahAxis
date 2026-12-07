export type HeadingSample = { heading: number; source: "webkit" | "absolute" };

type OrientationSample = Pick<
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
