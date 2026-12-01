import { calendarNotice, type CalendarDate } from "../domain/calendar";
import {
  CalendarEngine,
  CALENDAR_VERSION,
  civilDayNumber,
} from "../engines/calendar/table";
import {
  gregorianCalendar,
  hijriCalendar,
  ISLAMIC_EVENTS,
} from "../engines/calendar/schedules";
import { mathematicalHijriCoverage } from "../engines/calendar/mathematical";
import { METHOD_IDS, resolveMethod } from "../engines/prayer/methods";
import { calculateQibla, KAABA } from "../engines/qibla";
import { NamesEngine } from "../engines/names";
import { loadApiCalendar } from "./calendar";
import { calendarQuery, CalendarUnavailable } from "./prayer-calendar-policy";
import { ApiInputError } from "./prayer-api-input";
import pin from "../../docs/phase-05-uaq-release.json";

function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function params(request: Request) {
  if (request.url.length > 2048)
    throw new ApiInputError("Request URL too long");
  return new URL(request.url).searchParams;
}

function empty(p: URLSearchParams) {
  if (p.size) throw new ApiInputError("Unknown or repeated parameter");
}

function int(value: string, min: number, max: number) {
  if (!/^\d{1,4}$/.test(value)) throw new ApiInputError("Invalid integer");
  const n = Number(value);
  if (n < min || n > max)
    throw new ApiInputError("Integer outside supported range");
  return n;
}

// Calendar conversion is not restricted to the prayer engine's civil-date window.
function gregorianDate(value: string): CalendarDate {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const dayFirst = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
  if (!iso && !dayFirst) throw new ApiInputError("Invalid Gregorian date");
  const date = iso
    ? { year: Number(iso[1]), month: Number(iso[2]), day: Number(iso[3]) }
    : {
        year: Number(dayFirst![3]),
        month: Number(dayFirst![2]),
        day: Number(dayFirst![1]),
      };
  civilDayNumber(date);
  return date;
}

function hijriDate(value: string): CalendarDate {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (match)
    return {
      year: int(match[3]!, 1, 9999),
      month: int(match[2]!, 1, 12),
      day: int(match[1]!, 1, 30),
    };
  if (iso)
    return {
      year: int(iso[1]!, 1, 9999),
      month: int(iso[2]!, 1, 12),
      day: int(iso[3]!, 1, 30),
    };
  throw new ApiInputError("Expected Hijri date DD-MM-YYYY or YYYY-MM-DD");
}

function coord(value: string, max: number) {
  if (value.length > 32 || !/^-?\d+(?:\.\d+)?$/.test(value))
    throw new ApiInputError("Invalid coordinate");
  const n = Number(value);
  if (!Number.isFinite(n) || Math.abs(n) > max)
    throw new ApiInputError("Coordinate outside range");
  return n;
}

async function handle(fn: () => Response | Promise<Response>) {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof ApiInputError || error instanceof RangeError)
      return json(
        { status: "invalid-input", reason: "invalid-parameter-or-date" },
        400,
      );
    if (error instanceof CalendarUnavailable)
      return json({ status: "unavailable", reason: error.message }, 422);
    return json(
      { status: "unavailable", reason: "calculation-or-data-unavailable" },
      503,
    );
  }
}

export function methodsResponse(request: Request, calendar = false) {
  return handle(() => {
    empty(params(request));
    return json({
      status: "available",
      authorityConfirmed: false,
      data: calendar
        ? [
            {
              id: "MATHEMATICAL",
              status: "available",
              coverage: mathematicalHijriCoverage,
            },
            {
              id: "UAQ",
              status: "available-with-staged-data",
              sourceVersion: pin.version,
              sha256: pin.sha256,
              firstDate: pin.firstDate,
              lastDate: pin.lastDate,
            },
            { id: "HJCoSA", status: "unavailable", reason: "missing-source" },
            { id: "DIYANET", status: "unavailable", reason: "missing-source" },
          ]
        : METHOD_IDS.map((id) =>
            id === 99
              ? { id, name: "Custom", requiresParameters: true }
              : resolveMethod(id),
          ),
    });
  });
}

type CalendarOp =
  | "gToH"
  | "hToG"
  | "gToHCalendar"
  | "hToGCalendar"
  | "currentIslamicMonth"
  | "currentIslamicYear"
  | "nextHijriHoliday"
  | "hijriHolidays"
  | "specialDays"
  | "islamicMonths"
  | "islamicHolidaysByHijriYear"
  | "islamicYearFromGregorianForRamadan";
export function calendarUtility(
  request: Request,
  op: CalendarOp,
  values: string[] = [],
) {
  return handle(async () => {
    const p = params(request);
    if (op === "specialDays" || op === "islamicMonths") {
      empty(p);
      const months = [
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
      ];
      return json({
        status: "available",
        data:
          op === "specialDays"
            ? ISLAMIC_EVENTS
            : months.map((name, i) => ({ number: i + 1, name })),
        authorityConfirmed: false,
        notice: calendarNotice,
      });
    }
    const { settings, policy } = calendarQuery(p);
    if (policy !== undefined)
      throw new ApiInputError("Ramadan policy not applicable");
    const now = new Date();
    const today = {
      year: now.getUTCFullYear(),
      month: now.getUTCMonth() + 1,
      day: now.getUTCDate(),
    };
    const asOf = p.getAll("asOf");
    p.delete("asOf");
    const current = [
      "currentIslamicMonth",
      "currentIslamicYear",
      "nextHijriHoliday",
    ].includes(op);
    if (asOf.length > 1 || (!current && asOf.length))
      throw new ApiInputError("Invalid asOf");
    empty(p);
    const date = asOf[0] === undefined ? today : gregorianDate(asOf[0]);
    const metadata = {
      calendarEngine: CALENDAR_VERSION,
      settings,
      authorityConfirmed: false,
      notice: calendarNotice,
    };
    const engine =
      settings.method === "MATHEMATICAL"
        ? new CalendarEngine()
        : await loadApiCalendar();
    if (op === "islamicHolidaysByHijriYear") {
      const year = int(values[0] ?? "", 1, 9998);
      const data = [];
      for (const event of ISLAMIC_EVENTS) {
        const hijri = { year, month: event.month, day: event.day };
        const result = engine.toGregorian(hijri, settings);
        if (result.status !== "calculated")
          return json({ ...result, metadata }, 422);
        data.push({
          event,
          hijri,
          gregorian: result.date,
          sourceVersion: result.sourceVersion,
        });
      }
      return json({ status: "calculated", data, metadata });
    }
    if (op === "islamicYearFromGregorianForRamadan") {
      const year = int(values[0] ?? "", 1801, 2099);
      const data = gregorianCalendar(engine, year, undefined, settings);
      if (data.status !== "calculated" || !("rows" in data))
        return json({ ...data, metadata }, 422);
      const starts = data.rows.filter(
        (row) =>
          row.hijri.status === "calculated" &&
          row.hijri.date.month === 9 &&
          row.hijri.date.day === 1,
      );
      if (starts.length !== 1)
        return json(
          {
            status: "unavailable",
            reason: "ramadan-year-selection-required",
            candidates: starts,
            metadata,
          },
          409,
        );
      const start = starts[0]!;
      if (start.hijri.status !== "calculated")
        throw new Error("Unexpected calendar result");
      return json({
        status: "calculated",
        data: start.hijri.date.year,
        gregorian: start.gregorian,
        metadata,
      });
    }
    if (op === "gToH" || op === "hToG") {
      const input =
        op === "gToH"
          ? gregorianDate(values[0] ?? "")
          : hijriDate(values[0] ?? "");
      const result =
        op === "gToH"
          ? engine.toHijri(input, settings)
          : engine.toGregorian(input, settings);
      return json(
        { ...result, input, metadata },
        result.status === "calculated" ? 200 : 422,
      );
    }
    if (op === "gToHCalendar" || op === "hToGCalendar") {
      const month = int(values[0] ?? "", 1, 12);
      const year = int(values[1] ?? "", 1, 9998);
      const result =
        op === "gToHCalendar"
          ? gregorianCalendar(engine, year, month, settings)
          : hijriCalendar(engine, year, month, settings);
      return json(
        { ...result, metadata },
        result.status === "calculated" ? 200 : 422,
      );
    }
    if (op === "hijriHolidays") {
      const day = int(values[0] ?? "", 1, 30);
      const month = int(values[1] ?? "", 1, 12);
      return json({
        status: "calculated",
        data: ISLAMIC_EVENTS.filter(
          (event) => event.day === day && event.month === month,
        ),
        metadata,
      });
    }
    const hijri = engine.toHijri(date, settings);
    if (hijri.status !== "calculated") return json({ ...hijri, metadata }, 422);
    const reference = { date, convention: "UTC-civil-date" };
    if (op !== "nextHijriHoliday")
      return json({
        status: "calculated",
        data: op === "currentIslamicMonth" ? hijri.date.month : hijri.date.year,
        reference,
        hijri,
        metadata,
      });
    // Strictly later civil day; never skip an unavailable candidate date.
    for (const year of [hijri.date.year, hijri.date.year + 1]) {
      for (const event of ISLAMIC_EVENTS) {
        if (
          year === hijri.date.year &&
          (event.month < hijri.date.month ||
            (event.month === hijri.date.month && event.day <= hijri.date.day))
        )
          continue;
        const result = engine.toGregorian(
          { year, month: event.month, day: event.day },
          settings,
        );
        if (result.status !== "calculated")
          return json({ ...result, metadata }, 422);
        if (civilDayNumber(result.date) > civilDayNumber(date))
          return json({
            status: "calculated",
            event,
            gregorian: result.date,
            hijri: { year, month: event.month, day: event.day },
            reference,
            metadata,
          });
      }
    }
    return json(
      {
        status: "unavailable",
        reason: "no-event-in-supported-range",
        metadata,
      },
      422,
    );
  });
}

export function qiblaResponse(
  request: Request,
  latitude: string,
  longitude: string,
  compass = false,
  sizeValue = "256",
) {
  return handle(() => {
    empty(params(request));
    const result = calculateQibla({
      latitude: coord(latitude, 90),
      longitude: coord(longitude, 180),
    });
    if (result.status !== "calculated" || !compass)
      return json(
        { ...result, target: KAABA },
        result.status === "calculated" ? 200 : 422,
      );
    const size = int(sizeValue, 64, 1024);
    const direction = result.direction.toFixed(6);
    // Static true-north diagram; no device heading or external image assets.
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 256 256" role="img" aria-label="True north Qibla bearing ${direction} degrees"><circle cx="128" cy="128" r="112" fill="white" stroke="#23403b" stroke-width="2"/><g font-family="sans-serif" text-anchor="middle" fill="#23403b" font-size="15"><text x="128" y="35">N</text><text x="228" y="133">E</text><text x="128" y="231">S</text><text x="28" y="133">W</text><text x="128" y="194">${direction}°</text></g><g transform="rotate(${direction} 128 128)"><path d="M128 46 L114 135 L128 122 L142 135 Z" fill="#167a59"/></g><circle cx="128" cy="128" r="4" fill="#23403b"/></svg>`;
    return new Response(svg, {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  });
}

export function namesResponse(request: Request, selection?: string) {
  return handle(() => {
    empty(params(request));
    const engine = new NamesEngine();
    if (selection === undefined) {
      const result = engine.all();
      return json(result, result.status === "available" ? 200 : 503);
    }
    const numbers = selection.split(",");
    if (numbers.length > 99 || new Set(numbers).size !== numbers.length)
      throw new ApiInputError("Invalid name selection");
    const ids = numbers.map((value) => int(value, 1, 99));
    if (new Set(ids).size !== ids.length)
      throw new ApiInputError("Duplicate name number");
    const results = ids.map((id) => engine.byNumber(id));
    const unavailable = results.find(
      (result) => result.status === "unavailable",
    );
    return unavailable
      ? json(unavailable, 503)
      : json({ status: "available", data: results });
  });
}
