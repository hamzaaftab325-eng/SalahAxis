/** Presentation helpers; the great-circle calculation is unchanged. */
export function compassPoint(bearing: number) {
  if (!Number.isFinite(bearing)) throw new RangeError("Invalid bearing");
  const points = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return points[Math.round((((bearing % 360) + 360) % 360) / 22.5) % 16]!;
}

export function turnFromTrueHeading(bearing: number, heading: number) {
  if (
    !Number.isFinite(bearing) ||
    !Number.isFinite(heading) ||
    heading < 0 ||
    heading >= 360
  )
    throw new RangeError("Invalid true-north heading");
  return ((((bearing - heading + 180) % 360) + 360) % 360) - 180;
}

export function dialPoint(angle: number, radius: number, centerY = 132) {
  const radians = (angle * Math.PI) / 180;
  return {
    x: 160 + radius * Math.sin(radians),
    y: centerY - radius * Math.cos(radians),
  };
}
