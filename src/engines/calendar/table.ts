import type { CalendarDate, CalendarResult } from "../../domain/calendar";
import type { CalendarMethod } from "../../domain/calendar";
import {
  gregorianToMathematicalHijri,
  mathematicalHijriToGregorian,
  mathematicalHijriMonthLength,
} from "./mathematical";

export const CALENDAR_VERSION = "0.5.0-candidate.1";
export const DAY_MS = 86400000;
export type TableMethod = Exclude<CalendarMethod, "MATHEMATICAL">;
type Month = { year: number; month: number; start: string; length: number };
type Calculated = Extract<
  CalendarResult,
  { status: "calculated" | "predicted" }
>;
type Unavailable = Extract<CalendarResult, { status: "unavailable" }>;

export function unavailable(reason: Unavailable["reason"]): Unavailable {
  return { status: "unavailable", reason };
}

export function validateFields(date: CalendarDate) {
  if (
    !date ||
    ![date.year, date.month, date.day].every(Number.isSafeInteger) ||
    date.year < 1 ||
    date.year > 9999 ||
    date.month < 1 ||
    date.month > 12 ||
    date.day < 1 ||
    date.day > 31
  )
    throw new RangeError("Invalid calendar date");
}

export function civilDayNumber(date: CalendarDate): number {
  validateFields(date);
  const d = new Date(0);
  d.setUTCFullYear(date.year, date.month - 1, date.day);
  if (
    d.getUTCFullYear() !== date.year ||
    d.getUTCMonth() !== date.month - 1 ||
    d.getUTCDate() !== date.day
  )
    throw new RangeError("Invalid Gregorian day");
  return d.getTime() / DAY_MS;
}

export function dateFromDay(day: number): CalendarDate {
  if (!Number.isSafeInteger(day)) throw new RangeError("Invalid day number");
  const date = new Date(day * DAY_MS);
  const result = {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
  validateFields(result);
  return result;
}

export function formatCalendarDate(date: CalendarDate): string {
  validateFields(date);
  return [
    String(date.year).padStart(4, "0"),
    String(date.month).padStart(2, "0"),
    String(date.day).padStart(2, "0"),
  ].join("-");
}

function parseStart(value: unknown): number {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    throw new RangeError("Invalid table start");
  return civilDayNumber({
    year: Number(value.slice(0, 4)),
    month: Number(value.slice(5, 7)),
    day: Number(value.slice(8, 10)),
  });
}

function checkMethod(method: CalendarMethod) {
  if (!["MATHEMATICAL", "UAQ", "HJCoSA", "DIYANET"].includes(method))
    throw new RangeError("Invalid calendar method");
}

function checkAdjustment(adjustment: number) {
  if (!Number.isSafeInteger(adjustment) || Math.abs(adjustment) > 2)
    throw new RangeError("Calendar adjustment must be an integer from -2 to 2");
}

/** Original bounded month-index conversion. No runtime Intl/calendar dependency. */
export class MonthTable {
  private constructor(
    readonly method: TableMethod,
    readonly version: string,
    readonly sha256: string,
    private readonly rows: readonly Readonly<Month & { epochDay: number }>[],
  ) {}

  static async open(
    bytes: Uint8Array,
    pin: { method: TableMethod; version: string; sha256: string },
  ): Promise<MonthTable> {
    checkMethod(pin.method);
    if (
      !["UAQ", "HJCoSA", "DIYANET"].includes(pin.method) ||
      !/^[0-9a-f]{64}$/.test(pin.sha256) ||
      !/^[A-Za-z0-9._-]{1,80}$/.test(pin.version) ||
      bytes.length > 1024 * 1024
    )
      throw new RangeError("Invalid calendar table pin");
    const copy = new Uint8Array(bytes.length);
    copy.set(bytes);
    const hash = Array.from(
      new Uint8Array(await crypto.subtle.digest("SHA-256", copy)),
      (b) => b.toString(16).padStart(2, "0"),
    ).join("");
    if (hash !== pin.sha256) throw new Error("Calendar checksum mismatch");
    const parsed: unknown = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(copy),
    );
    if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 12000)
      throw new RangeError("Invalid calendar month table");
    const rows: Readonly<Month & { epochDay: number }>[] = [];
    for (const value of parsed as unknown[]) {
      if (!value || typeof value !== "object" || Array.isArray(value))
        throw new RangeError("Invalid calendar row");
      const row = value as Record<string, unknown>;
      if (
        typeof row.year !== "number" ||
        typeof row.month !== "number" ||
        typeof row.start !== "string" ||
        (row.length !== 29 && row.length !== 30)
      )
        throw new RangeError("Invalid calendar row fields");
      validateFields({ year: row.year, month: row.month, day: 1 });
      const epochDay = parseStart(row.start);
      const previous = rows.at(-1);
      if (
        previous &&
        (row.year * 12 + row.month !==
          previous.year * 12 + previous.month + 1 ||
          epochDay !== previous.epochDay + previous.length)
      )
        throw new RangeError("Noncontiguous calendar table");
      rows.push(
        Object.freeze({
          year: row.year,
          month: row.month,
          start: row.start,
          length: row.length,
          epochDay,
        }),
      );
    }
    return new MonthTable(pin.method, pin.version, hash, Object.freeze(rows));
  }

  private result(date: CalendarDate): Calculated {
    return {
      status: "calculated",
      method: this.method,
      sourceVersion: this.version,
      date,
    };
  }

  get coverage() {
    const first = this.rows[0]!;
    const last = this.rows.at(-1)!;
    return {
      gregorianStart: dateFromDay(first.epochDay),
      gregorianEnd: dateFromDay(last.epochDay + last.length - 1),
      hijriStart: { year: first.year, month: first.month, day: 1 },
      hijriEnd: { year: last.year, month: last.month, day: last.length },
    };
  }

  toHijri(day: number): Calculated | Unavailable {
    if (!Number.isSafeInteger(day)) throw new RangeError("Invalid day number");
    const first = this.rows[0]!;
    const last = this.rows.at(-1)!;
    if (day < first.epochDay || day >= last.epochDay + last.length)
      return unavailable("unsupported-range");
    let lo = 0,
      hi = this.rows.length - 1;
    while (lo < hi) {
      const mid = Math.floor((lo + hi + 1) / 2);
      if (this.rows[mid]!.epochDay <= day) lo = mid;
      else hi = mid - 1;
    }
    const row = this.rows[lo]!;
    return this.result({
      year: row.year,
      month: row.month,
      day: day - row.epochDay + 1,
    });
  }

  monthLength(year: number, month: number): number | undefined {
    validateFields({ year, month, day: 1 });
    const first = this.rows[0]!;
    const row = this.rows[year * 12 + month - (first.year * 12 + first.month)];
    return row?.length;
  }

  toGregorian(date: CalendarDate): Calculated | Unavailable {
    validateFields(date);
    if (date.day > 30) throw new RangeError("Invalid Hijri day");
    const first = this.rows[0]!;
    const row =
      this.rows[date.year * 12 + date.month - (first.year * 12 + first.month)];
    if (!row) return unavailable("unsupported-range");
    if (date.day > row.length) throw new RangeError("Invalid Hijri day");
    return this.result(dateFromDay(row.epochDay + date.day - 1));
  }
}

export type CalendarSettings = Readonly<{
  method: CalendarMethod;
  adjustment?: number;
}>;
export type CalendarTables = Readonly<Partial<Record<TableMethod, MonthTable>>>;

/** +1 advances the Hijri label by one day; reverse conversion subtracts one day. */
export class CalendarEngine {
  constructor(private readonly tables: CalendarTables = {}) {}

  private table(method: TableMethod): MonthTable | undefined {
    const table = this.tables[method];
    if (table && table.method !== method)
      throw new Error("Calendar method identity mismatch");
    return table;
  }

  toHijri(date: CalendarDate, settings: CalendarSettings): CalendarResult {
    checkMethod(settings.method);
    const adjustment = settings.adjustment ?? 0;
    checkAdjustment(adjustment);
    const day = civilDayNumber(date);
    if (settings.method === "MATHEMATICAL") {
      const original = gregorianToMathematicalHijri(date);
      if (original.status === "unavailable") return original;
      return gregorianToMathematicalHijri(dateFromDay(day + adjustment));
    }
    const table = this.table(settings.method);
    if (!table) return unavailable("missing-source");
    if (table.toHijri(day).status === "unavailable")
      return unavailable("unsupported-range");
    return table.toHijri(day + adjustment);
  }

  monthLength(
    year: number,
    month: number,
    method: CalendarMethod,
  ): number | undefined {
    checkMethod(method);
    validateFields({ year, month, day: 1 });
    if (method === "MATHEMATICAL")
      return year <= 1600
        ? mathematicalHijriMonthLength(year, month)
        : undefined;
    return this.table(method)?.monthLength(year, month);
  }

  toGregorian(date: CalendarDate, settings: CalendarSettings): CalendarResult {
    checkMethod(settings.method);
    const adjustment = settings.adjustment ?? 0;
    checkAdjustment(adjustment);
    validateFields(date);
    if (date.day > 30) throw new RangeError("Invalid Hijri day");
    const method = settings.method;
    const table = method === "MATHEMATICAL" ? undefined : this.table(method);
    const base =
      method === "MATHEMATICAL"
        ? mathematicalHijriToGregorian(date)
        : table
          ? table.toGregorian(date)
          : unavailable("missing-source");
    if (base.status !== "calculated") return base;
    const result = dateFromDay(civilDayNumber(base.date) - adjustment);
    if (this.toHijri(result, settings).status !== "calculated")
      return unavailable("unsupported-range");
    return { ...base, date: result };
  }
}
