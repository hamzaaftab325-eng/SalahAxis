import { calendarNotice } from "../domain/calendar";
import {
  resolveCandidates,
  selectAddress,
} from "../engines/geocoding/resolver";
import {
  GeocodeError,
  type Candidate,
  type Fetcher,
} from "../engines/geocoding/types";
import { geocodeErrorResponse } from "./address-api";
import {
  calculateCivilPrayerDay,
  CivilTimeZone,
  type CivilDate,
  GEOGRAPHY_VERSION,
  resolveLocation,
  type LocationInput,
} from "../engines/geography";
import { PRAYER_VERSION, type Options } from "../engines/prayer";
import { CalendarEngine, CALENDAR_VERSION } from "../engines/calendar/table";
import { loadApiCalendar } from "./calendar";
import {
  calendarQuery,
  CalendarUnavailable,
  hijriPeriod,
  ramadanForDate,
} from "./prayer-calendar-policy";
import { ASTRONOMY_VERSION } from "../engines/astronomy";
import { loadApiGeography } from "./geography";
import {
  calendarDates,
  nextPrayer,
  parseAsOf,
  adjacentDates,
} from "./prayer-period";
import {
  ApiInputError,
  parseDailyRequest,
  requestDate,
} from "./prayer-api-input";

function json(body: unknown, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function unavailable(reason: string, status = 422) {
  return json({ status: "unavailable", reason }, status);
}

/** Native candidate contract, not a parity or religious-authority claim. */
type Operation =
  | { kind: "daily"; date: string }
  | { kind: "calendar"; period: string[]; hijri?: boolean }
  | { kind: "next"; date?: string };

async function prayerResponse(
  request: Request,
  operation: Operation,
  mode: "coordinates" | "city" | "address",
  fetcher?: Fetcher,
) {
  try {
    if (request.url.length > 2048)
      throw new ApiInputError("Request URL too long");
    const url = new URL(request.url);
    const asOf =
      operation.kind === "next" ? parseAsOf(url.searchParams) : undefined;
    const { settings, policy } = calendarQuery(url.searchParams);
    const query = parseDailyRequest(url.toString(), mode, policy !== undefined);
    if (policy !== undefined && query.options.ramadan !== undefined)
      throw new ApiInputError("Choose ramadanPolicy or ramadan, not both");
    if (
      operation.kind !== "daily" &&
      query.options.method === 4 &&
      policy === undefined
    )
      throw new ApiInputError(
        "Method 4 periods require ramadanPolicy=civil-day or sunset-next-day",
      );
    if (policy !== undefined && query.options.method !== 4)
      throw new ApiInputError("ramadanPolicy requires method 4");
    // Validate route dates before opening immutable data files.
    const prevalidatedDates =
      operation.kind === "calendar"
        ? operation.hijri
          ? undefined
          : calendarDates(operation.period)
        : operation.date === undefined
          ? []
          : [requestDate(operation.date)];
    const engine =
      settings.method === "MATHEMATICAL"
        ? new CalendarEngine()
        : await loadApiCalendar();
    const periodRows =
      operation.kind === "calendar" && operation.hijri
        ? hijriPeriod(engine, operation.period, settings)
        : undefined;
    const dates =
      prevalidatedDates ?? periodRows?.map((row) => row.gregorian) ?? [];
    const { rules, boundaries, cities } = await loadApiGeography();
    let input: LocationInput;
    let cityMetadata;
    let addressMetadata: Candidate | undefined;
    if (query.mode === "city") {
      const matches = (await cities.search(query.city, query.country)).filter(
        (city) => query.cityId === undefined || city.id === query.cityId,
      );
      if (matches.length === 0) return unavailable("city-not-found", 404);
      if (matches.length !== 1)
        return json(
          {
            status: "unavailable",
            reason: "city-ambiguous",
            candidates: matches.slice(0, 20).map((city) => ({
              id: city.id,
              name: city.name,
              country: city.country,
              admin1: city.admin1,
            })),
            truncated: matches.length > 20,
          },
          409,
        );
      const city = matches[0]!;
      input = {
        coordinates: { latitude: city.latitude, longitude: city.longitude },
      };
      cityMetadata = {
        id: city.id,
        name: city.name,
        country: city.country,
        admin1: city.admin1,
        version: cities.version,
        sha256: cities.sha256,
        timeZone: city.timeZone,
      };
    } else if (query.mode === "address") {
      addressMetadata = selectAddress(
        await resolveCandidates(query.address, request.headers, fetcher),
      );
      input = { coordinates: addressMetadata.coordinates };
    } else {
      input = query.input;
    }
    if (input.timeZone !== undefined) {
      try {
        new CivilTimeZone(input.timeZone, rules);
      } catch (error) {
        if (error instanceof RangeError)
          throw new ApiInputError("Timezone unavailable in pinned IANA rules");
        throw error;
      }
    }
    const index =
      input.timeZone === undefined
        ? await boundaries.indexFor(input.coordinates)
        : undefined;
    const location = resolveLocation(input, index, rules);
    if (location.status === "unavailable") return json(location, 422);
    if (
      cityMetadata &&
      new CivilTimeZone(cityMetadata.timeZone, rules).timeZone !==
        location.timeZone
    )
      return unavailable("timezone-source-disagreement");
    const optionsFor = (date: CivilDate): Options =>
      policy === undefined
        ? query.options
        : {
            ...query.options,
            ramadan: ramadanForDate(engine, date, settings, policy).ramadan,
          };
    const calculate = (date: CivilDate) =>
      calculateCivilPrayerDay(date, input, optionsFor(date), index, rules);
    const metadata = {
      location,
      ...(cityMetadata ? { city: cityMetadata } : {}),
      ...(addressMetadata
        ? {
            address: addressMetadata,
            providerAttribution: {
              name: "Geoapify",
              url: "https://www.geoapify.com/",
            },
          }
        : {}),
      prayerEngine: PRAYER_VERSION,
      astronomyEngine: ASTRONOMY_VERSION,
      geographyEngine: GEOGRAPHY_VERSION,
      timeZoneRuleVersion: rules.version,
      timeZoneRuleSha256: rules.sha256,
      options: query.options,
      calendarEngine: CALENDAR_VERSION,
      calendarSettings: settings,
      ...(policy === undefined ? {} : { ramadanPolicy: policy }),
      authorityConfirmed: false,
      notice: calendarNotice,
    };
    if (operation.kind === "next") {
      const instant = asOf!;
      const local = new CivilTimeZone(location.timeZone, rules).localize(
        instant,
      );
      const date = dates[0] ?? {
        year: local.wall.year,
        month: local.wall.month,
        day: local.wall.day,
      };
      if (
        date.year !== local.wall.year ||
        date.month !== local.wall.month ||
        date.day !== local.wall.day
      )
        throw new ApiInputError("at must belong to the requested local date");
      const result = nextPrayer(adjacentDates(date).map(calculate), instant);
      return json(
        {
          ...result,
          metadata,
          ...(result.status === "calculated"
            ? {
                hijri: engine.toHijri(result.date, settings),
                options: optionsFor(result.date),
              }
            : {}),
        },
        result.status === "calculated" ? 200 : 422,
      );
    }
    if (operation.kind === "calendar") {
      const started = performance.now();
      const rows = [];
      for (const date of dates) {
        if (performance.now() - started > 10_000)
          return unavailable("calculation-budget-exceeded", 503);
        const schedule = calculate(date);
        rows.push(
          schedule.status === "calculated"
            ? {
                status: "calculated",
                date,
                timings: schedule.timings,
                hijri: engine.toHijri(date, settings),
                options: optionsFor(date),
                solarDate: schedule.solarDate,
                warnings: schedule.warnings,
              }
            : { status: "unavailable", date, reason: schedule.reason },
        );
      }
      const body = {
        status: "calculated",
        calendar: operation.hijri ? "hijri" : "gregorian",
        rows,
        metadata,
      };
      if (Buffer.byteLength(JSON.stringify(body)) > 3 * 1024 * 1024)
        return unavailable("response-budget-exceeded", 503);
      return json(body, 200);
    }
    const date = dates[0]!;
    const schedule = calculate(date);
    if (schedule.status !== "calculated") return json(schedule, 422);
    return json(
      {
        status: "calculated",
        date,
        timings: schedule.timings,
        hijri: engine.toHijri(date, settings),
        metadata: {
          ...metadata,
          options: optionsFor(date),
          solarDate: schedule.solarDate,
          midnightMode: schedule.native.midnightMode,
          warnings: schedule.warnings,
        },
      },
      200,
    );
  } catch (error) {
    if (error instanceof GeocodeError) return geocodeErrorResponse(error);
    if (error instanceof CalendarUnavailable) return unavailable(error.message);
    if (error instanceof ApiInputError)
      return json({ status: "invalid-input", reason: error.message }, 400);
    return unavailable("calculation-or-data-unavailable", 503);
  }
}

export function dailyPrayerResponse(
  request: Request,
  date: string,
  mode: "coordinates" | "city" | "address",
  fetcher?: Fetcher,
) {
  return prayerResponse(request, { kind: "daily", date }, mode, fetcher);
}

export function calendarPrayerResponse(
  request: Request,
  period: string[],
  mode: "coordinates" | "city" | "address",
  hijri = false,
  fetcher?: Fetcher,
) {
  return prayerResponse(
    request,
    { kind: "calendar", period, hijri },
    mode,
    fetcher,
  );
}

export function nextPrayerResponse(
  request: Request,
  date?: string,
  mode: "coordinates" | "city" | "address" = "coordinates",
  fetcher?: Fetcher,
) {
  return prayerResponse(
    request,
    { kind: "next", ...(date === undefined ? {} : { date }) },
    mode,
    fetcher,
  );
}
