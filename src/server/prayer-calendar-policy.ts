import type { CalendarMethod } from "../domain/calendar";
import { hijriCalendar } from "../engines/calendar/schedules";
import {
  CalendarEngine,
  civilDayNumber,
  dateFromDay,
  type CalendarSettings,
} from "../engines/calendar/table";
import type { CivilDate } from "../engines/geography";
import { ApiInputError } from "./prayer-api-input";

export class CalendarUnavailable extends Error {}

export type RamadanPolicy = "civil-day" | "sunset-next-day";

function take(params: URLSearchParams, name: string) {
  const values = params.getAll(name);
  if (values.length > 1) throw new ApiInputError("Repeated parameter: " + name);
  params.delete(name);
  return values[0];
}

export function calendarQuery(params: URLSearchParams) {
  const method = take(params, "calendarMethod") ?? "UAQ";
  if (method !== "UAQ" && method !== "MATHEMATICAL") {
    if (method === "HJCoSA" || method === "DIYANET")
      throw new CalendarUnavailable("calendar-method-not-available");
    throw new ApiInputError("Unknown calendarMethod");
  }
  const adjustment = take(params, "adjustment") ?? "0";
  if (!/^(?:-?[12]|0)$/.test(adjustment))
    throw new ApiInputError("adjustment must be an integer from -2 to 2");
  const policy = take(params, "ramadanPolicy");
  if (
    policy !== undefined &&
    policy !== "civil-day" &&
    policy !== "sunset-next-day"
  )
    throw new ApiInputError("Invalid ramadanPolicy");
  const settings: CalendarSettings = {
    method: method as CalendarMethod,
    adjustment: Number(adjustment),
  };
  return { settings, policy: policy as RamadanPolicy | undefined };
}

/** Calculated convention only. Never an authority-confirmed Ramadan date. */
export function ramadanForDate(
  engine: CalendarEngine,
  date: CivilDate,
  settings: CalendarSettings,
  policy: RamadanPolicy,
) {
  const labelDate =
    policy === "sunset-next-day" ? dateFromDay(civilDayNumber(date) + 1) : date;
  const result = engine.toHijri(labelDate, settings);
  if (result.status !== "calculated")
    throw new CalendarUnavailable("ramadan-calendar-date-unavailable");
  return {
    ramadan: result.date.month === 9,
    labelDate,
    hijri: result.date,
    sourceVersion: result.sourceVersion,
    policy,
  };
}

export function hijriPeriod(
  engine: CalendarEngine,
  period: string[],
  settings: CalendarSettings,
) {
  const [yearText, monthText] = period;
  if (
    period.length < 1 ||
    period.length > 2 ||
    !yearText ||
    !/^\d{4}$/.test(yearText) ||
    (monthText !== undefined && !/^(?:0?[1-9]|1[0-2])$/.test(monthText))
  )
    throw new ApiInputError("Expected Hijri year or year/month");
  const year = Number(yearText);
  if (year < 1 || year > 9998) throw new ApiInputError("Invalid Hijri year");
  const result = hijriCalendar(
    engine,
    year,
    monthText === undefined ? undefined : Number(monthText),
    settings,
  );
  if (result.status !== "calculated" || !("rows" in result))
    throw new CalendarUnavailable("hijri-period-unavailable");
  if (
    result.rows.length > 366 ||
    result.rows.some(
      (row) => row.gregorian.year < 1801 || row.gregorian.year > 2099,
    )
  )
    throw new CalendarUnavailable("prayer-date-range-unavailable");
  return result.rows;
}
