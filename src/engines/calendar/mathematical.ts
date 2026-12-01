import type { CalendarDate, CalendarResult } from "../../domain/calendar";

export const MATHEMATICAL_HIJRI_VERSION = "0.5.0-mathematical.1";
export const MATHEMATICAL_HIJRI_CONVENTION = "tabular-civil-type-II";
const DAY_MS = 86_400_000;
const EPOCH = Math.floor(Date.UTC(622, 6, 19) / DAY_MS);
const MIN_DAY = Math.floor(Date.UTC(1800, 0, 1) / DAY_MS);
const MAX_DAY = Math.floor(Date.UTC(2100, 11, 31) / DAY_MS);
const MAX_HIJRI_YEAR = 1600;
const LEAP_YEARS = new Set([2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29]);

function dateFields(date: CalendarDate) {
  if (
    !date ||
    ![date.year, date.month, date.day].every(Number.isSafeInteger) ||
    date.year < 1 ||
    date.month < 1 ||
    date.month > 12 ||
    date.day < 1
  )
    throw new RangeError("Invalid calendar date");
}

function gregorianMonthLength(year: number, month: number): number {
  if (month === 2)
    return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

function gregorianDay(date: CalendarDate): number | undefined {
  dateFields(date);
  if (date.day > gregorianMonthLength(date.year, date.month))
    throw new RangeError("Invalid Gregorian day");
  if (date.year < 1800 || date.year > 2100) return undefined;
  return Date.UTC(date.year, date.month - 1, date.day) / DAY_MS;
}

function checkHijriYear(year: number) {
  if (!Number.isSafeInteger(year) || year < 1 || year > MAX_HIJRI_YEAR)
    throw new RangeError("Hijri arithmetic year must be within 1–1600 AH");
}

export function isMathematicalHijriLeapYear(year: number): boolean {
  checkHijriYear(year);
  return LEAP_YEARS.has(((year - 1) % 30) + 1);
}

export function mathematicalHijriMonthLength(
  year: number,
  month: number,
): number {
  checkHijriYear(year);
  if (!Number.isSafeInteger(month) || month < 1 || month > 12)
    throw new RangeError("Invalid Hijri month");
  if (month === 12) return isMathematicalHijriLeapYear(year) ? 30 : 29;
  return month % 2 === 1 ? 30 : 29;
}

/** Integer days before the year: 354 ordinary days plus the elapsed leap days. */
function yearStart(year: number): number {
  return EPOCH + 354 * (year - 1) + Math.floor((11 * year + 3) / 30);
}

/** Alternating 30/29 day months, with the leap day at the end of month 12. */
function monthOffset(month: number): number {
  return 29 * (month - 1) + Math.floor(month / 2);
}

function fromDay(day: number): CalendarDate {
  let lo = 1;
  let hi = MAX_HIJRI_YEAR;
  while (lo < hi) {
    const mid = Math.floor((lo + hi + 1) / 2);
    if (yearStart(mid) <= day) lo = mid;
    else hi = mid - 1;
  }
  const year = lo;
  let remaining = day - yearStart(year);
  let month = 1;
  while (remaining >= mathematicalHijriMonthLength(year, month)) {
    remaining -= mathematicalHijriMonthLength(year, month);
    month++;
  }
  return { year, month, day: remaining + 1 };
}

function result(date: CalendarDate): CalendarResult {
  return {
    status: "calculated",
    method: "MATHEMATICAL",
    sourceVersion: MATHEMATICAL_HIJRI_VERSION,
    date,
  };
}

const unavailable = (): CalendarResult => ({
  status: "unavailable",
  reason: "unsupported-range",
});

/** Gregorian civil dates, never local system clock or sunset instants. */
export function gregorianToMathematicalHijri(
  date: CalendarDate,
): CalendarResult {
  const day = gregorianDay(date);
  if (day === undefined) return unavailable();
  return result(fromDay(day));
}

export function mathematicalHijriToGregorian(
  date: CalendarDate,
): CalendarResult {
  dateFields(date);
  // Check the leap rule for any positive safe year without unbounded arithmetic.
  const monthLength =
    date.month === 12
      ? LEAP_YEARS.has(((date.year - 1) % 30) + 1)
        ? 30
        : 29
      : date.month % 2 === 1
        ? 30
        : 29;
  if (date.day > monthLength) throw new RangeError("Invalid Hijri day");
  if (date.year > MAX_HIJRI_YEAR) return unavailable();
  const day = yearStart(date.year) + monthOffset(date.month) + date.day - 1;
  if (day < MIN_DAY || day > MAX_DAY) return unavailable();
  const civil = new Date(day * DAY_MS);
  return result({
    year: civil.getUTCFullYear(),
    month: civil.getUTCMonth() + 1,
    day: civil.getUTCDate(),
  });
}

export const mathematicalHijriCoverage = Object.freeze({
  gregorianStart: Object.freeze({ year: 1800, month: 1, day: 1 }),
  gregorianEnd: Object.freeze({ year: 2100, month: 12, day: 31 }),
  hijriStart: Object.freeze(fromDay(MIN_DAY)),
  hijriEnd: Object.freeze(fromDay(MAX_DAY)),
  convention: MATHEMATICAL_HIJRI_CONVENTION,
  sourceVersion: MATHEMATICAL_HIJRI_VERSION,
});
