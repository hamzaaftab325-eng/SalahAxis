import { parseCivilDate, type CivilDate } from "../engines/geography";
import {
  resolveMethod,
  TUNE_ORDER,
  type Options,
  type TuneField,
} from "../engines/prayer";
import type { CustomMethod, Twilight } from "../engines/prayer/methods";
import { normalizeAddress } from "../engines/geocoding/types";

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
  mode: "coordinates" | "city" | "address",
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
    "shafaq",
    "tune",
    "imsakMinutes",
    "rounding",
    "fajrAngle",
    "ishaAngle",
    "ishaMinutes",
    "maghribAngle",
    "maghribMinutes",
    ...(mode === "coordinates"
      ? ["latitude", "longitude", "timezonestring"]
      : mode === "city"
        ? ["city", "country", "cityId"]
        : ["address"]),
  ]);
  for (const key of p.keys()) {
    if (!allowed.has(key) || p.getAll(key).length !== 1)
      throw new ApiInputError("Unknown or repeated parameter: " + key);
  }
  const method = integer(p.get("method"), "method", 0, 99);
  const twilight = (name: "isha" | "maghrib"): Twilight | undefined => {
    const angle = p.get(name + "Angle");
    const minutes = p.get(name + "Minutes");
    if (angle !== null && minutes !== null)
      throw new ApiInputError("Choose angle or minutes for " + name);
    if (angle !== null)
      return { angle: number(angle, name + "Angle", 0.001, 30) };
    if (minutes !== null)
      return { minutes: number(minutes, name + "Minutes", 0, 240) };
    return undefined;
  };
  let custom: CustomMethod | undefined;
  const customKeys = [
    "fajrAngle",
    "ishaAngle",
    "ishaMinutes",
    "maghribAngle",
    "maghribMinutes",
  ];
  if (method === 99) {
    const isha = twilight("isha");
    const maghrib = twilight("maghrib");
    if (!isha) throw new ApiInputError("Custom Isha rule required");
    custom = {
      fajr: number(p.get("fajrAngle"), "fajrAngle", 0.001, 30),
      isha,
      ...(maghrib === undefined ? {} : { maghrib }),
    };
  } else if (customKeys.some((key) => p.has(key))) {
    throw new ApiInputError("Custom rules require method 99");
  }
  try {
    resolveMethod(method, custom);
  } catch {
    throw new ApiInputError("Unsupported prayer method or custom rules");
  }
  const shafaq = p.get("shafaq") ?? "general";
  if (shafaq !== "general" && shafaq !== "ahmer" && shafaq !== "abyad")
    throw new ApiInputError("Invalid shafaq");
  const rounding = p.get("rounding") ?? "nearest";
  if (rounding !== "nearest" && rounding !== "up" && rounding !== "none")
    throw new ApiInputError("Invalid rounding");
  const imsakMinutes = integer(
    p.get("imsakMinutes") ?? "10",
    "imsakMinutes",
    0,
    120,
  );
  const tune: Partial<Record<TuneField, number>> = {};
  if (p.has("tune")) {
    const parts = p.get("tune")!.split(",");
    if (parts.length !== TUNE_ORDER.length)
      throw new ApiInputError("tune must contain nine integer offsets");
    for (const [i, field] of TUNE_ORDER.entries())
      tune[field] = integer(parts[i]!, "tune", -120, 120);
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
    shafaq,
    rounding,
    imsakMinutes,
    tune,
    ...(custom === undefined ? {} : { custom }),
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
  if (mode === "address")
    return {
      mode: "address" as const,
      options,
      address: normalizeAddress(p.get("address")),
    };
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
