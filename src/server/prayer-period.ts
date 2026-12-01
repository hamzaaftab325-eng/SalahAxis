import {
  civilDateAtUtc,
  civilDateEpoch,
  type calculateCivilPrayerDay,
  type CivilDate,
} from "../engines/geography";
import { ApiInputError, requestDate } from "./prayer-api-input";

const DAY = 86_400_000;

export function calendarDates(period: string[]): CivilDate[] {
  if (period.length === 4 && period[0] === "from" && period[2] === "to") {
    const start = civilDateEpoch(requestDate(period[1]!));
    const end = civilDateEpoch(requestDate(period[3]!));
    const count = (end - start) / DAY + 1;
    if (count < 1 || count > 366)
      throw new ApiInputError("Date range must cover 1–366 inclusive days");
    return Array.from({ length: count }, (_, i) =>
      civilDateAtUtc(start + i * DAY),
    );
  }
  const [yearText, monthText] = period;
  if (
    period.length < 1 ||
    period.length > 2 ||
    !yearText ||
    !/^\d{4}$/.test(yearText) ||
    (monthText !== undefined && !/^(?:0?[1-9]|1[0-2])$/.test(monthText))
  )
    throw new ApiInputError("Expected calendar year or year/month");
  const year = Number(yearText);
  if (year < 1801 || year > 2099)
    throw new ApiInputError("Calendar year must be 1801–2099");
  const month = monthText === undefined ? 1 : Number(monthText);
  const start = Date.UTC(year, month - 1, 1);
  const end =
    monthText === undefined
      ? Date.UTC(year + 1, 0, 1)
      : Date.UTC(year, month, 1);
  const count = (end - start) / DAY;
  if (count < 1 || count > 366) throw new ApiInputError("Invalid period");
  return Array.from({ length: count }, (_, i) =>
    civilDateAtUtc(start + i * DAY),
  );
}

export function adjacentDates(date: CivilDate): CivilDate[] {
  const base = civilDateEpoch(date);
  const dates = [-1, 0, 1].map((shift) => civilDateAtUtc(base + shift * DAY));
  if (dates.some((d) => d.year < 1801 || d.year > 2099))
    throw new ApiInputError("Adjacent prayer dates outside supported range");
  return dates;
}

export function parseAsOf(params: URLSearchParams, now = Date.now()): number {
  const values = params.getAll("at");
  if (values.length === 0) return now;
  const value = values[0];
  if (
    values.length !== 1 ||
    !value ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)
  )
    throw new ApiInputError("at must be an explicit UTC ISO 8601 instant");
  const ms = Date.parse(value);
  if (
    !Number.isFinite(ms) ||
    new Date(ms).toISOString() !==
      (value.includes(".") ? value : value.replace(/Z$/, ".000Z"))
  )
    throw new ApiInputError("Invalid at instant");
  const year = new Date(ms).getUTCFullYear();
  if (year < 1801 || year > 2099)
    throw new ApiInputError("at outside supported range");
  params.delete("at");
  return ms;
}

const prayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
type Schedule = ReturnType<typeof calculateCivilPrayerDay>;

export function nextPrayer(schedules: Schedule[], asOf: number) {
  // Fail closed if an unavailable event could change the next-prayer answer.
  const candidates = [];
  for (const schedule of schedules) {
    if (schedule.status !== "calculated")
      return { status: "unavailable" as const, reason: schedule.reason };
    for (const prayer of prayers) {
      const event = schedule.timings[prayer];
      if (event.status !== "calculated")
        return {
          status: "unavailable" as const,
          reason: "incomplete-prayer-events",
        };
      if (event.epochMs > asOf)
        candidates.push({ prayer, event, date: schedule.date });
    }
  }
  candidates.sort((a, b) => a.event.epochMs - b.event.epochMs);
  const first = candidates[0];
  if (!first)
    return {
      status: "unavailable" as const,
      reason: "no-next-prayer-in-window",
    };
  if (candidates[1]?.event.epochMs === first.event.epochMs)
    return { status: "unavailable" as const, reason: "ambiguous-next-prayer" };
  return {
    status: "calculated" as const,
    asOf: new Date(asOf).toISOString(),
    ...first,
  };
}
