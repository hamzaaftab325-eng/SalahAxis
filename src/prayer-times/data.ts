import {
  civil,
  dateInZone,
  event,
  iso,
  prayers,
  queryFor,
  record,
  type Civil,
  type Event,
  type Location,
} from "@/landing/data";
import {
  timingFields,
  tuneOrder,
  type TimingField,
} from "@/domain/prayer-contract";

export const schedule = [
  "Fajr",
  "Sunrise",
  "Dhuhr",
  "Asr",
  "Maghrib",
  "Isha",
] as const;
export type Settings = {
  method: string;
  school: string;
  high: string;
  midnight: string;
  rounding: string;
  calendar: string;
  adjustment: string;
  imsak: string;
  shafaq: string;
  ramadan: string;
  fajr: string;
  ishaKind: string;
  isha: string;
  maghribKind: string;
  maghrib: string;
  tune: string[];
  clock: string;
};
export const defaults: Settings = {
  method: "3",
  school: "0",
  high: "3",
  midnight: "default",
  rounding: "nearest",
  calendar: "UAQ",
  adjustment: "0",
  imsak: "10",
  shafaq: "general",
  ramadan: "civil-day",
  fajr: "18",
  ishaKind: "Angle",
  isha: "17",
  maghribKind: "Minutes",
  maghrib: "0",
  tune: tuneOrder.map(() => "0"),
  clock: "12",
};
export const initialLocation: Location = {
  kind: "city",
  city: "Islamabad",
  country: "PK",
};
const integer = (s: string, min: number, max: number) =>
  /^-?\d+$/.test(s) && Number(s) >= min && Number(s) <= max;
const number = (s: string, min: number, max: number) =>
  /^\d+(\.\d+)?$/.test(s) && Number(s) >= min && Number(s) <= max;
const one = (s: string, options: string[]) => options.includes(s);
export function validSettings(s: Settings) {
  return (
    one(s.method, [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12",
      "13",
      "14",
      "15",
      "16",
      "17",
      "18",
      "19",
      "20",
      "21",
      "22",
      "23",
      "99",
    ]) &&
    one(s.school, ["0", "1"]) &&
    one(s.high, ["1", "2", "3"]) &&
    one(s.midnight, ["default", "0", "1"]) &&
    one(s.rounding, ["nearest", "up", "none"]) &&
    one(s.calendar, ["UAQ", "MATHEMATICAL"]) &&
    integer(s.adjustment, -2, 2) &&
    integer(s.imsak, 0, 120) &&
    one(s.shafaq, ["general", "ahmer", "abyad"]) &&
    one(s.ramadan, ["civil-day", "sunset-next-day"]) &&
    number(s.fajr, 0.001, 30) &&
    one(s.ishaKind, ["Angle", "Minutes"]) &&
    number(
      s.isha,
      s.ishaKind === "Angle" ? 0.001 : 0,
      s.ishaKind === "Angle" ? 30 : 240,
    ) &&
    one(s.maghribKind, ["Angle", "Minutes"]) &&
    number(
      s.maghrib,
      s.maghribKind === "Angle" ? 0.001 : 0,
      s.maghribKind === "Angle" ? 30 : 240,
    ) &&
    s.tune.length === tuneOrder.length &&
    s.tune.every((v) => integer(v, -120, 120)) &&
    one(s.clock, ["12", "24"])
  );
}
export function decodeSettings(value: unknown): Settings | null {
  const raw = record(value);
  const settings = { ...defaults };
  for (const k of Object.keys(defaults) as (keyof Settings)[]) {
    if (k === "tune") {
      if (
        Array.isArray(raw.tune) &&
        raw.tune.every((v) => typeof v === "string")
      )
        settings.tune = raw.tune;
    } else if (typeof raw[k] === "string") {
      settings[k] = raw[k];
    }
  }
  return validSettings(settings) ? settings : null;
}
export function parameters(location: Location, s: Settings) {
  const p = new URLSearchParams(queryFor(location, s.method, s.school));
  p.set("latitudeAdjustmentMethod", s.high);
  p.set("calendarMethod", s.calendar);
  p.set("adjustment", s.adjustment);
  p.set("rounding", s.rounding);
  p.set("imsakMinutes", s.imsak);
  p.set("shafaq", s.shafaq);
  p.set("tune", s.tune.join(","));
  if (s.midnight !== "default") p.set("midnightMode", s.midnight);
  if (s.method === "4") p.set("ramadanPolicy", s.ramadan);
  if (s.method === "99") {
    p.set("fajrAngle", s.fajr);
    p.set("isha" + s.ishaKind, s.isha);
    p.set("maghrib" + s.maghribKind, s.maghrib);
  }
  return p.toString();
}
export const routeSuffix = (location: Location) =>
  location.kind === "city" ? "ByCity" : "";
export type Row = {
  date: Civil;
  hijri: Civil | null;
  timings: Record<TimingField, Event | null>;
  reason: string;
};
export function parseRow(value: unknown): Row | null {
  const raw = record(value);
  const date = civil(raw.date);
  if (!date) return null;
  const timings = record(raw.timings);
  return {
    date,
    hijri: civil(record(raw.hijri).date),
    timings: Object.fromEntries(
      timingFields.map((name) => [name, event(timings[name])]),
    ) as Row["timings"],
    reason:
      raw.status === "calculated" ? "" : String(raw.reason ?? "Unavailable"),
  };
}
export type Snapshot = {
  date: Civil;
  zone: string;
  coordinates: { latitude: number; longitude: number };
  row: Row | null;
  next: { prayer: (typeof prayers)[number]; event: Event; date: Civil } | null;
};
async function request(path: string, signal: AbortSignal) {
  const response = await fetch(path, {
    signal,
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  const body: unknown = await response.json();
  return { ok: response.ok, body: record(body) };
}
export async function today(
  location: Location,
  query: string,
  signal: AbortSignal,
): Promise<Snapshot> {
  const suffix = routeSuffix(location);
  const upcoming = await request(
    "/v1/nextPrayer" + suffix + "?" + query,
    signal,
  );
  const place = record(record(upcoming.body.metadata).location);
  const coords = record(place.coordinates);
  if (
    typeof place.timeZone !== "string" ||
    typeof coords.latitude !== "number" ||
    typeof coords.longitude !== "number" ||
    !Number.isFinite(coords.latitude) ||
    !Number.isFinite(coords.longitude)
  )
    throw Error("Location or timezone unavailable");
  const asOf =
    typeof upcoming.body.asOf === "string"
      ? Date.parse(upcoming.body.asOf)
      : Date.now();
  const date = dateInZone(
    Number.isFinite(asOf) ? asOf : Date.now(),
    place.timeZone,
  );
  const daily = await request(
    "/v1/timings" + suffix + "/" + iso(date) + "?" + query,
    signal,
  );
  const name = prayers.find((p) => p === upcoming.body.prayer);
  const nextEvent = event(upcoming.body.event);
  const nextDate = civil(upcoming.body.date);
  return {
    date,
    zone: place.timeZone,
    coordinates: { latitude: coords.latitude, longitude: coords.longitude },
    row: daily.ok ? parseRow(daily.body) : null,
    next:
      upcoming.ok && name && nextEvent && nextDate
        ? { prayer: name, event: nextEvent, date: nextDate }
        : null,
  };
}
export async function periodRows(path: string, signal: AbortSignal) {
  const result = await request(path, signal);
  if (
    !result.ok ||
    result.body.status !== "calculated" ||
    !Array.isArray(result.body.rows) ||
    result.body.rows.length > 366
  )
    throw Error("Schedule unavailable for the selected dates and settings.");
  const rows = result.body.rows.map(parseRow);
  if (rows.some((r) => r === null)) throw Error("Invalid schedule response");
  return rows.filter((r): r is Row => r !== null);
}
export function formatTime(value: Event | null, clock: string) {
  if (!value) return "—";
  const pad = (v: number) => String(v).padStart(2, "0");
  return clock === "24"
    ? pad(value.hour) + ":" + pad(value.minute)
    : pad(value.hour % 12 || 12) +
        ":" +
        pad(value.minute) +
        (value.hour < 12 ? " AM" : " PM");
}
export function dayShift(date: string, days: number) {
  const ms = Date.parse(date + "T00:00:00Z");
  return new Date(ms + days * 86400000).toISOString().slice(0, 10);
}
export function validDate(s: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(s) &&
    s >= "1801-01-01" &&
    s <= "2099-12-31" &&
    Number.isFinite(Date.parse(s + "T00:00:00Z")) &&
    dayShift(s, 0) === s
  );
}
export const periods = [
  "Today",
  "Tomorrow",
  "Weekly",
  "Monthly",
  "Yearly",
  "Custom range",
] as const;
export type Period = (typeof periods)[number];
export function periodPath(
  location: Location,
  query: string,
  date: string,
  end: string,
  period: Period,
  hijri: boolean,
  year: string,
  month: string,
) {
  const suffix = routeSuffix(location);
  if (hijri && (period === "Monthly" || period === "Yearly")) {
    if (
      !/^\d{4}$/.test(year) ||
      Number(year) < 1 ||
      Number(year) > 9998 ||
      !integer(month, 1, 12)
    )
      return null;
    return (
      "/v1/hijriCalendar" +
      suffix +
      "/" +
      year +
      (period === "Monthly" ? "/" + month : "") +
      "?" +
      query
    );
  }
  if (!validDate(date)) return null;
  const root = "/v1/calendar" + suffix + "/";
  if (period === "Monthly")
    return (
      root + date.slice(0, 4) + "/" + Number(date.slice(5, 7)) + "?" + query
    );
  if (period === "Yearly") return root + date.slice(0, 4) + "?" + query;
  const first = period === "Tomorrow" ? dayShift(date, 1) : date;
  const last =
    period === "Weekly"
      ? dayShift(first, 6)
      : period === "Custom range"
        ? end
        : first;
  if (
    !validDate(first) ||
    !validDate(last) ||
    last < first ||
    (Date.parse(last) - Date.parse(first)) / 86400000 >= 366
  )
    return null;
  return root + "from/" + first + "/to/" + last + "?" + query;
}
export function csvCell(s: string) {
  return (
    '"' + (/^[=+\-@\t\r]/.test(s) ? "'" : "") + s.replace(/"/g, '""') + '"'
  );
}
