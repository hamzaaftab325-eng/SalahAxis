import type { CalendarDate, CalendarResult } from "@/domain/calendar";

export type Method = "UAQ" | "MATHEMATICAL";
export type Period = Pick<CalendarDate, "year" | "month">;
export type Calculated = Extract<
  CalendarResult,
  { status: "calculated" | "predicted" }
> & { status: "calculated" };
export type CalendarRow = {
  gregorian: CalendarDate;
  hijri: Calculated;
  events: { id: string; name: string; status: "calculated" }[];
};

export const months = [
  "Muharram",
  "Safar",
  "Rabi al-Awwal",
  "Rabi al-Thani",
  "Jumada al-Ula",
  "Jumada al-Thani",
  "Rajab",
  "Shaban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qadah",
  "Dhu al-Hijjah",
] as const;

export const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function iso(date: CalendarDate) {
  return [
    String(date.year).padStart(4, "0"),
    String(date.month).padStart(2, "0"),
    String(date.day).padStart(2, "0"),
  ].join("-");
}

export function localToday() {
  const date = new Date();
  return iso({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  });
}

export function civilDate(date: CalendarDate) {
  const value = new Date(0);
  value.setUTCFullYear(date.year, date.month - 1, date.day);
  value.setUTCHours(0, 0, 0, 0);
  return value;
}

export function mondayOffset(date: CalendarDate) {
  return (civilDate(date).getUTCDay() + 6) % 7;
}

export function gregorianLabel(date: CalendarDate, short = false) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: short ? "short" : "long",
    ...(short ? {} : { year: "numeric" }),
    timeZone: "UTC",
  }).format(civilDate(date));
}

export function hijriLabel(date: CalendarDate) {
  return date.day + " " + months[date.month - 1] + " " + date.year + " AH";
}

export function shiftMonth(period: Period, amount: number): Period | null {
  const index = (period.year - 1) * 12 + period.month - 1 + amount;
  if (index < 0 || index >= 9998 * 12) return null;
  return { year: Math.floor(index / 12) + 1, month: (index % 12) + 1 };
}

export async function convertDate(
  direction: "gToH" | "hToG",
  date: string,
  method: Method,
  signal: AbortSignal,
): Promise<Calculated> {
  const response = await fetch(
    "/v1/" +
      direction +
      "/" +
      encodeURIComponent(date) +
      "?calendarMethod=" +
      method,
    { signal },
  );
  const result = (await response.json()) as CalendarResult;
  if (!response.ok || result.status !== "calculated")
    throw new Error("Date unavailable for this method or outside its range.");
  return { ...result, status: "calculated" };
}

export async function loadMonth(
  period: Period,
  method: Method,
  signal: AbortSignal,
): Promise<CalendarRow[]> {
  const response = await fetch(
    "/v1/hToGCalendar/" +
      period.month +
      "/" +
      period.year +
      "?calendarMethod=" +
      method,
    { signal },
  );
  const result = (await response.json()) as {
    status: string;
    authorityConfirmed?: boolean;
    rows?: CalendarRow[];
  };
  if (
    !response.ok ||
    result.status !== "calculated" ||
    result.authorityConfirmed !== false ||
    !Array.isArray(result.rows)
  )
    throw new Error("This month is unavailable for the selected method.");
  if (
    result.rows.length &&
    (result.rows.length < 29 ||
      result.rows.length > 30 ||
      result.rows.some(
        (row, index) =>
          row.hijri.status !== "calculated" ||
          row.hijri.date.year !== period.year ||
          row.hijri.date.month !== period.month ||
          row.hijri.date.day !== index + 1,
      ))
  )
    throw new Error("Calendar data is incomplete.");
  return result.rows;
}
