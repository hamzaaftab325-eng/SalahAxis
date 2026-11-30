import { dateToUtcMidnight, type CivilDate } from "../astronomy";
export type Shafaq = "general" | "ahmer" | "abyad";
// Published empirical coefficients, evaluated with original table interpolation.
const coefficients = {
  dawn: [75, 28.65, 19.44, 32.74, 48.1],
  general: [75, 25.6, 2.05, -9.21, 6.14],
  ahmer: [62, 17.4, -7.16, 5.12, 19.44],
  abyad: [75, 25.6, 7.16, 36.84, 81.84],
} as const;
export function seasonalMinutes(
  date: CivilDate,
  latitude: number,
  mode: Shafaq | "dawn",
  profile: "native" | "reference" = "native",
  referenceTimezone = "UTC",
): number {
  if (
    !Number.isFinite(latitude) ||
    Math.abs(latitude) > 90 ||
    !Object.hasOwn(coefficients, mode)
  )
    throw new RangeError("Invalid seasonal input");
  const midnight = dateToUtcMidnight(date);
  const month = latitude >= 0 ? 11 : 5;
  const anchorYear =
    midnight < Date.UTC(date.year, month, 21) ? date.year - 1 : date.year;
  const solstice = Date.UTC(anchorYear, month, 21);
  const length = (Date.UTC(anchorYear + 1, month, 21) - solstice) / 86400000;
  const currentAnchor = Date.UTC(date.year, month, 21);
  let day = (midnight - solstice) / 86400000;
  if (profile === "reference") {
    // Reference hypothesis: the seasonal anchor is UTC while the requested
    // date is local. Count whole signed days before indexing the 365-day cycle.
    const zone = new Intl.DateTimeFormat("en-GB", {
      timeZone: referenceTimezone,
      timeZoneName: "longOffset",
    })
      .formatToParts(midnight)
      .find((part) => part.type === "timeZoneName")?.value;
    const match = zone?.match(/^GMT([+-])(\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (zone !== "GMT" && !match)
      throw new RangeError("Unsupported reference timezone offset");
    const offset = match
      ? (match[1] === "-" ? -1 : 1) *
        (Number(match[2]) +
          Number(match[3]) / 60 +
          Number(match[4] ?? 0) / 3600)
      : 0;
    const diff = Math.trunc(
      (midnight - currentAnchor) / 86400000 - offset / 24,
    );
    day = diff > 0 ? diff : 365 + diff;
  }
  const [base, a, b, c, d] = coefficients[mode];
  const nodes = [
    0,
    91,
    137,
    183,
    229,
    275,
    profile === "reference" ? 366 : length,
  ];
  const values = [a, b, c, d, c, b, a];
  const i = nodes.findIndex((n) => day < n) - 1;
  const span = nodes[i + 1]! - nodes[i]!;
  const weight = (day - nodes[i]!) / span;
  return (
    base +
    ((profile === "reference"
      ? Math.abs(latitude)
      : Math.min(Math.abs(latitude), 60)) /
      55) *
      (values[i]! * (1 - weight) + values[i + 1]! * weight)
  );
}

/** Whole-minute empirical interval used by the reference convention. */
export function referenceSeasonalMinutes(
  date: CivilDate,
  latitude: number,
  mode: Shafaq | "dawn",
  timezone = "UTC",
): number {
  return Math.round(
    seasonalMinutes(date, latitude, mode, "reference", timezone),
  );
}
