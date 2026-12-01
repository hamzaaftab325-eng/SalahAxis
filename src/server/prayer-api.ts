import { calendarNotice } from "../domain/calendar";
import {
  calculateCivilPrayerDay,
  CivilTimeZone,
  resolveLocation,
  type LocationInput,
} from "../engines/geography";
import { PRAYER_VERSION } from "../engines/prayer";
import { ASTRONOMY_VERSION } from "../engines/astronomy";
import { loadApiGeography } from "./geography";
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
export async function dailyPrayerResponse(
  request: Request,
  dateValue: string,
  mode: "coordinates" | "city",
) {
  try {
    const date = requestDate(dateValue);
    const query = parseDailyRequest(request.url, mode);
    const { rules, boundaries, cities } = await loadApiGeography();
    let input: LocationInput;
    let cityMetadata;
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
    const schedule = calculateCivilPrayerDay(
      date,
      input,
      query.options,
      index,
      rules,
    );
    if (schedule.status !== "calculated") return json(schedule, 422);
    return json(
      {
        status: "calculated",
        date,
        timings: schedule.timings,
        metadata: {
          location: schedule.location,
          ...(cityMetadata ? { city: cityMetadata } : {}),
          prayerEngine: PRAYER_VERSION,
          astronomyEngine: ASTRONOMY_VERSION,
          geographyEngine: schedule.version,
          timeZoneRuleVersion: schedule.timeZoneRuleVersion,
          timeZoneRuleSha256: rules.sha256,
          solarDate: schedule.solarDate,
          options: query.options,
          midnightMode: schedule.native.midnightMode,
          authorityConfirmed: false,
          warnings: schedule.warnings,
          notice: calendarNotice,
        },
      },
      200,
    );
  } catch (error) {
    if (error instanceof ApiInputError)
      return json({ status: "invalid-input", reason: error.message }, 400);
    return unavailable("calculation-or-data-unavailable", 503);
  }
}
