import type { CalendarDate, CalendarResult } from "../../domain/calendar";
import { calendarNotice } from "../../domain/calendar";
import {
  calculateCivilPrayerDay,
  type LocationInput,
  type PinnedCivilRules,
  type TimezoneBoundaryIndex,
} from "../geography";
import type { Options } from "../prayer";
import {
  CalendarEngine,
  type CalendarSettings,
  civilDayNumber,
  dateFromDay,
  unavailable,
} from "./table";

export const ISLAMIC_EVENTS = [
  { month: 1, day: 1, id: "hijri-new-year", name: "Hijri New Year" },
  { month: 1, day: 10, id: "ashura", name: "Ashura" },
  {
    month: 3,
    day: 12,
    id: "mawlid-sunni-convention",
    name: "Mawlid (traditional Sunni date)",
  },
  { month: 9, day: 1, id: "ramadan-start", name: "Ramadan begins" },
  { month: 10, day: 1, id: "eid-al-fitr", name: "Eid al-Fitr" },
  { month: 12, day: 9, id: "arafah", name: "Day of Arafah" },
  { month: 12, day: 10, id: "eid-al-adha", name: "Eid al-Adha" },
] as const;

function events(date: CalendarDate) {
  return ISLAMIC_EVENTS.filter(
    (event) => event.month === date.month && event.day === date.day,
  ).map((event) => ({
    id: event.id,
    name: event.name,
    status: "calculated" as const,
  }));
}

function row(
  engine: CalendarEngine,
  gregorian: CalendarDate,
  settings: CalendarSettings,
) {
  const hijri = engine.toHijri(gregorian, settings);
  return {
    gregorian,
    hijri,
    events: hijri.status === "calculated" ? events(hijri.date) : [],
  };
}
type Row = ReturnType<typeof row>;

function finish(rows: Row[], settings: CalendarSettings) {
  const failure = rows.find((r) => r.hijri.status === "unavailable");
  if (failure && failure.hijri.status === "unavailable") return failure.hijri;
  return {
    status: "calculated" as const,
    method: settings.method,
    adjustment: settings.adjustment ?? 0,
    rows,
    notice: calendarNotice,
    authorityConfirmed: false as const,
  };
}

export function gregorianCalendar(
  engine: CalendarEngine,
  year: number,
  month: number | undefined,
  settings: CalendarSettings,
) {
  if (
    !Number.isSafeInteger(year) ||
    year < 1 ||
    year > 9998 ||
    (month !== undefined &&
      (!Number.isSafeInteger(month) || month < 1 || month > 12))
  )
    throw new RangeError("Invalid calendar period");
  const start = civilDayNumber({ year, month: month ?? 1, day: 1 });
  const end = civilDayNumber(
    month === undefined || month === 12
      ? { year: year + 1, month: 1, day: 1 }
      : { year, month: month + 1, day: 1 },
  );
  const rows: Row[] = [];
  for (let day = start; day < end; day++)
    rows.push(row(engine, dateFromDay(day), settings));
  return finish(rows, settings);
}

export function hijriCalendar(
  engine: CalendarEngine,
  year: number,
  month: number | undefined,
  settings: CalendarSettings,
) {
  if (
    !Number.isSafeInteger(year) ||
    year < 1 ||
    year > 9998 ||
    (month !== undefined &&
      (!Number.isSafeInteger(month) || month < 1 || month > 12))
  )
    throw new RangeError("Invalid calendar period");
  const first = engine.toGregorian(
    { year, month: month ?? 1, day: 1 },
    settings,
  );
  if (first.status !== "calculated") return first;
  const finalMonth = month ?? 12;
  const finalLength = engine.monthLength(year, finalMonth, settings.method);
  if (finalLength === undefined) return unavailable("unsupported-range");
  const last = engine.toGregorian(
    { year, month: finalMonth, day: finalLength },
    settings,
  );
  if (last.status !== "calculated") return last;
  const start = civilDayNumber(first.date),
    end = civilDayNumber(last.date) + 1;
  if (
    month === undefined
      ? end - start < 348 || end - start > 360
      : end - start !== finalLength
  )
    throw new Error("Invalid Hijri period");
  const rows: Row[] = [];
  for (let day = start; day < end; day++)
    rows.push(row(engine, dateFromDay(day), settings));
  return finish(rows, settings);
}

type PrayerSettings = Omit<Options, "ramadan">;

/** Internal candidate. Calendar label is not authority confirmation. */
export function ramadanTimetable(
  engine: CalendarEngine,
  year: number,
  settings: CalendarSettings,
  input: LocationInput,
  prayer: PrayerSettings,
  rules: PinnedCivilRules,
  index?: TimezoneBoundaryIndex,
) {
  const month = hijriCalendar(engine, year, 9, settings);
  if (month.status !== "calculated" || !("rows" in month)) return month;
  if (
    month.rows.some((r) => r.gregorian.year < 1801 || r.gregorian.year > 2099)
  )
    return unavailable("unsupported-range");
  const rows = month.rows.map((r) => {
    const schedule = calculateCivilPrayerDay(
      r.gregorian,
      input,
      { ...prayer, ramadan: true },
      index,
      rules,
    );
    if (schedule.status !== "calculated")
      return { ...r, status: "unavailable" as const, reason: schedule.reason };
    return {
      ...r,
      status: "calculated" as const,
      schedule,
      fastingStarts: schedule.timings.Fajr,
      imsakAdvisory: schedule.timings.Imsak,
      iftar: schedule.timings.Maghrib,
    };
  });
  return {
    ...month,
    rows,
    status: "predicted" as const,
    authorityConfirmed: false as const,
    policy:
      "Calculated Ramadan dates and Fajr/Maghrib timings; Imsak is advisory, not a separate obligatory fasting start.",
  };
}

/** Validate the shape of separately reviewed evidence; not an authority authenticator. */
export function localConfirmationEvidence(
  value: Extract<CalendarResult, { status: "confirmed" }>,
): boolean {
  try {
    if (value.status !== "confirmed") return false;
    const { date, locality, authority, sourceUrl, announcedAt } = value;
    if (
      !Number.isSafeInteger(date.year) ||
      date.year < 1 ||
      date.month < 1 ||
      date.month > 12 ||
      !Number.isInteger(date.month) ||
      !Number.isInteger(date.day) ||
      date.day < 1 ||
      date.day > 30
    )
      return false;
    if (
      ![locality, authority].every(
        (v) => typeof v === "string" && v.trim().length > 0 && v.length <= 256,
      )
    )
      return false;
    const url = new URL(sourceUrl);
    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(announcedAt) &&
      Number.isFinite(Date.parse(announcedAt)) &&
      new Date(announcedAt).toISOString() ===
        (announcedAt.includes(".")
          ? announcedAt
          : announcedAt.replace(/Z$/, ".000Z"))
    );
  } catch {
    return false;
  }
}
