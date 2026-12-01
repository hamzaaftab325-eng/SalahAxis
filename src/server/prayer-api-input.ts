import { parseCivilDate, type CivilDate } from "../engines/geography";
import { resolveMethod, type Options } from "../engines/prayer";

export class ApiInputError extends Error {}

export function requestDate(value: string): CivilDate {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
  const iso = match ? `${match[3]}-${match[2]}-${match[1]}` : value;
  try {
    const date = parseCivilDate(iso);
    if (date.year < 1801 || date.year > 2099) throw new RangeError();
    return date;
  } catch {
    throw new ApiInputError(
      "Invalid date; use DD-MM-YYYY or YYYY-MM-DD (1801–2099)",
    );
  }
}

function number(value: string | null, name: string, min: number, max: number) {
  if (value === null || value.length > 32 || !/^-?\d+(?:\.\d+)?$/.test(value))
    throw new ApiInputError("Invalid " + name);
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > max)
    throw new ApiInputError("Invalid " + name);
  return n;
}

function integer(value: string | null, name: string, min: number, max: number) {
  const n = number(value, name, min, max);
  if (!Number.isInteger(n)) throw new ApiInputError("Invalid " + name);
  return n;
}

export function parseDailyRequest(
  url: string,
  mode: "coordinates" | "city",
  deriveRamadan = false,
) {
  if (url.length > 2048) throw new ApiInputError("Request URL too long");
  const p = new URL(url).searchParams;
  const allowed = new Set([
    "method",
    "school",
    "latitudeAdjustmentMethod",
    "midnightMode",
    "ramadan",
    ...(mode === "coordinates"
      ? ["latitude", "longitude", "timezonestring"]
      : ["city", "country", "cityId"]),
  ]);
  for (const key of p.keys()) {
    if (!allowed.has(key) || p.getAll(key).length !== 1)
      throw new ApiInputError("Unknown or repeated parameter: " + key);
  }
  const method = integer(p.get("method"), "method", 0, 99);
  try {
    resolveMethod(method);
  } catch {
    throw new ApiInputError(
      "Unsupported method; custom methods are not enabled in this candidate",
    );
  }
  const school = integer(p.get("school") ?? "0", "school", 0, 1) as 0 | 1;
  const highLatitude = integer(
    p.get("latitudeAdjustmentMethod") ?? "3",
    "latitudeAdjustmentMethod",
    1,
    3,
  ) as 1 | 2 | 3;
  const midnight = p.has("midnightMode")
    ? (integer(p.get("midnightMode"), "midnightMode", 0, 1) as 0 | 1)
    : undefined;
  const ramadan = p.get("ramadan");
  if (ramadan !== null && ramadan !== "true" && ramadan !== "false")
    throw new ApiInputError("ramadan must be true or false");
  if (method === 4 && ramadan === null && !deriveRamadan)
    throw new ApiInputError("Method 4 requires an explicit ramadan setting");
  const options: Options = {
    method,
    school,
    highLatitude,
    ...(midnight !== undefined ? { midnight } : {}),
    ...(ramadan !== null ? { ramadan: ramadan === "true" } : {}),
  };
  if (mode === "coordinates") {
    const coordinates = {
      latitude: number(p.get("latitude"), "latitude", -90, 90),
      longitude: number(p.get("longitude"), "longitude", -180, 180),
    };
    const timeZone = p.get("timezonestring");
    if (
      timeZone !== null &&
      (timeZone.length > 128 ||
        !/^[A-Za-z][A-Za-z0-9._+-]*(\/[A-Za-z0-9._+-]+)*$/.test(timeZone))
    )
      throw new ApiInputError("Invalid named IANA timezone");
    return {
      mode: "coordinates" as const,
      options,
      input: { coordinates, ...(timeZone !== null ? { timeZone } : {}) },
    };
  }
  const city = p.get("city");
  const country = p.get("country");
  if (
    !city ||
    city.trim() !== city ||
    city.length > 200 ||
    !/[\p{L}\p{N}]/u.test(city)
  )
    throw new ApiInputError("Invalid city");
  if (!country || !/^[A-Za-z]{2}$/.test(country))
    throw new ApiInputError("Country must be an ISO 3166-1 alpha-2 code");
  const cityId = p.has("cityId")
    ? integer(p.get("cityId"), "cityId", 1, Number.MAX_SAFE_INTEGER)
    : undefined;
  return {
    mode: "city" as const,
    options,
    city,
    country: country.toUpperCase(),
    cityId,
  };
}
