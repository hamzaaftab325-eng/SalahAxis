import type { PinnedCivilRules } from "./pinned-rules";

/** Civil time is independent of the solar model. Pinned rules avoid runtime version drift. */
export const GEOGRAPHY_VERSION = "0.4.0-candidate.1";
const DAY = 86_400_000;
const HOUR = 3_600_000;

export type CivilDate = Readonly<{ year: number; month: number; day: number }>;
export type WallTime = CivilDate &
  Readonly<{
    hour: number;
    minute: number;
    second: number;
    millisecond: number;
  }>;
export type UtcInterval = Readonly<{ start: number; end: number }>;
export type LocalInstant = Readonly<{
  epochMs: number;
  utc: string;
  timeZone: string;
  wall: WallTime;
  offsetSeconds: number;
}>;
export type CivilDay =
  | {
      status: "available";
      intervals: readonly UtcInterval[];
      durationMs: number;
    }
  | { status: "unavailable"; reason: "skipped-civil-date" };
export type WallResolution =
  | { status: "unique"; instant: LocalInstant }
  | { status: "ambiguous"; instants: readonly LocalInstant[] }
  | { status: "unavailable"; reason: "nonexistent-local-time" };

type OffsetSegment = UtcInterval & { offsetMs: number };

export function civilDateEpoch(date: CivilDate): number {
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
  )
    throw new RangeError("Invalid Gregorian date (1800–2100)");
  const epoch = Date.UTC(year, month - 1, day);
  const check = new Date(epoch);
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day)
    throw new RangeError("Invalid Gregorian date");
  return epoch;
}

export function civilDateAtUtc(epochMs: number): CivilDate {
  if (!Number.isSafeInteger(epochMs))
    throw new RangeError("Invalid UTC instant");
  const date = new Date(epochMs);
  const result = {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
  civilDateEpoch(result);
  return result;
}

export function parseCivilDate(value: string): CivilDate {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    throw new RangeError("Expected YYYY-MM-DD");
  const result = {
    year: Number(value.slice(0, 4)),
    month: Number(value.slice(5, 7)),
    day: Number(value.slice(8, 10)),
  };
  civilDateEpoch(result);
  return result;
}

function wallEpoch(wall: WallTime): number {
  const base = civilDateEpoch(wall);
  const { hour, minute, second, millisecond } = wall;
  if (
    ![hour, minute, second, millisecond].every(Number.isInteger) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59 ||
    second < 0 ||
    second > 59 ||
    millisecond < 0 ||
    millisecond > 999
  )
    throw new RangeError("Invalid wall-clock time");
  return base + hour * HOUR + minute * 60_000 + second * 1000 + millisecond;
}

export class CivilTimeZone {
  readonly timeZone: string;
  private readonly formatter: Intl.DateTimeFormat | undefined;
  private readonly rules: PinnedCivilRules | undefined;

  constructor(timeZone: string, rules?: PinnedCivilRules) {
    if (
      typeof timeZone !== "string" ||
      timeZone.length > 128 ||
      !/^[A-Za-z][A-Za-z0-9._+-]*(\/[A-Za-z0-9._+-]+)*$/.test(timeZone)
    )
      throw new RangeError("Expected a named IANA timezone");
    this.rules = rules;
    if (rules) {
      this.timeZone = rules.zone(timeZone);
      this.formatter = undefined;
      return;
    }
    this.formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      calendar: "gregory",
      numberingSystem: "latn",
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      fractionalSecondDigits: 3,
    });
    this.timeZone = this.formatter.resolvedOptions().timeZone;
  }

  private wall(epochMs: number): WallTime {
    if (!Number.isSafeInteger(epochMs))
      throw new RangeError("Invalid UTC instant");
    if (this.rules) {
      const date = new Date(
        epochMs + this.rules.offsetSeconds(this.timeZone, epochMs) * 1000,
      );
      return {
        year: date.getUTCFullYear(),
        month: date.getUTCMonth() + 1,
        day: date.getUTCDate(),
        hour: date.getUTCHours(),
        minute: date.getUTCMinutes(),
        second: date.getUTCSeconds(),
        millisecond: date.getUTCMilliseconds(),
      };
    }
    const parts = this.formatter!.formatToParts(epochMs);
    const read = (type: Intl.DateTimeFormatPartTypes): number => {
      const part = parts.find((entry) => entry.type === type);
      if (!part || !/^\d+$/.test(part.value))
        throw new Error("Incomplete Gregorian timezone formatting");
      return Number(part.value);
    };
    return {
      year: read("year"),
      month: read("month"),
      day: read("day"),
      hour: read("hour"),
      minute: read("minute"),
      second: read("second"),
      millisecond: read("fractionalSecond"),
    };
  }

  localize(epochMs: number): LocalInstant {
    // Validate the UTC year too; Intl output without an era is not suitable for BCE.
    civilDateAtUtc(epochMs);
    const wall = this.wall(epochMs);
    return {
      epochMs,
      utc: new Date(epochMs).toISOString(),
      timeZone: this.timeZone,
      wall,
      offsetSeconds: (wallEpoch(wall) - epochMs) / 1000,
    };
  }

  private offset(epochMs: number): number {
    return wallEpoch(this.wall(epochMs)) - epochMs;
  }

  /** Hourly probes bracket IANA transitions; binary search gives exact boundaries.
   * Assumes no two offset transitions occur within one probe hour. */
  private segments(date: CivilDate): OffsetSegment[] {
    const base = civilDateEpoch(date);
    // Keep the probe window and adjacent local dates inside supported years.
    if (date.year < 1801 || date.year > 2099)
      throw new RangeError("Civil day supported range is 1801–2099");
    const start = base - 2 * DAY;
    const end = base + 3 * DAY;
    if (this.rules) return this.rules.segments(this.timeZone, start, end);
    const result: OffsetSegment[] = [];
    let segmentStart = start;
    let currentOffset = this.offset(start);
    for (let probe = start + HOUR; probe <= end; probe += HOUR) {
      const nextOffset = this.offset(probe);
      if (nextOffset === currentOffset) continue;
      let left = probe - HOUR;
      let right = probe;
      while (right - left > 1) {
        const middle = Math.floor((left + right) / 2);
        if (this.offset(middle) === currentOffset) left = middle;
        else right = middle;
      }
      result.push({ start: segmentStart, end: right, offsetMs: currentOffset });
      segmentStart = right;
      currentOffset = nextOffset;
    }
    if (segmentStart < end)
      result.push({ start: segmentStart, end, offsetMs: currentOffset });
    return result;
  }

  civilDay(date: CivilDate): CivilDay {
    const base = civilDateEpoch(date);
    const intervals: { start: number; end: number }[] = [];
    for (const segment of this.segments(date)) {
      const start = Math.max(segment.start, base - segment.offsetMs);
      const end = Math.min(segment.end, base + DAY - segment.offsetMs);
      if (start >= end) continue;
      const previous = intervals.at(-1);
      if (previous && previous.end === start) previous.end = end;
      else intervals.push({ start, end });
    }
    if (!intervals.length)
      return { status: "unavailable", reason: "skipped-civil-date" };
    return {
      status: "available",
      intervals,
      durationMs: intervals.reduce(
        (sum, item) => sum + item.end - item.start,
        0,
      ),
    };
  }

  resolveWallTime(wall: WallTime): WallResolution {
    const base = wallEpoch(wall);
    const instants = this.segments(wall)
      .map((segment) => ({ segment, epochMs: base - segment.offsetMs }))
      .filter(
        ({ segment, epochMs }) =>
          epochMs >= segment.start && epochMs < segment.end,
      )
      .map(({ epochMs }) => this.localize(epochMs))
      .sort((a, b) => a.epochMs - b.epochMs);
    const first = instants[0];
    if (!first)
      return { status: "unavailable", reason: "nonexistent-local-time" };
    if (instants.length === 1) return { status: "unique", instant: first };
    return { status: "ambiguous", instants };
  }
}

export type SolarDateSelection =
  | {
      status: "selected";
      solarDate: CivilDate;
      transit: number;
      civilDay: Extract<CivilDay, { status: "available" }>;
    }
  | {
      status: "unavailable";
      reason:
        | "skipped-civil-date"
        | "no-local-solar-transit"
        | "multiple-local-solar-transits";
    };

/** Select the native longitude-based day by its millisecond-resolution solar transit. */
export function selectSolarDate(
  date: CivilDate,
  zone: CivilTimeZone,
  transitForDate: (date: CivilDate) => number,
): SolarDateSelection {
  const civilDay = zone.civilDay(date);
  if (civilDay.status === "unavailable") return civilDay;
  const base = civilDateEpoch(date);
  const matches: { solarDate: CivilDate; transit: number }[] = [];
  for (let shift = -2; shift <= 2; shift++) {
    const solarDate = civilDateAtUtc(base + shift * DAY);
    const transit = transitForDate(solarDate);
    if (!Number.isSafeInteger(transit))
      throw new RangeError("Invalid solar transit");
    if (
      civilDay.intervals.some(
        ({ start, end }) => transit >= start && transit < end,
      )
    )
      matches.push({ solarDate, transit });
  }
  const first = matches[0];
  if (!first)
    return { status: "unavailable", reason: "no-local-solar-transit" };
  if (matches.length !== 1)
    return { status: "unavailable", reason: "multiple-local-solar-transits" };
  return { status: "selected", ...first, civilDay };
}
