import { formatCountdown } from "./countdown";
import type { Location } from "./location";

export const prayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
export type Prayer = (typeof prayers)[number];
export type Event = { epochMs: number; hour: number; minute: number };
export type { Location } from "./location";
export type Civil = { year: number; month: number; day: number };

export function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}
export function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}
export function civil(value: unknown): Civil | null {
  const v = record(value);
  return finite(v.year) &&
    finite(v.month) &&
    finite(v.day) &&
    Number.isInteger(v.year) &&
    Number.isInteger(v.month) &&
    Number.isInteger(v.day) &&
    v.month >= 1 &&
    v.month <= 12 &&
    v.day >= 1 &&
    v.day <= 31
    ? { year: v.year, month: v.month, day: v.day }
    : null;
}
export function event(value: unknown): Event | null {
  const v = record(value),
    w = record(record(v.local).wall);
  return v.status === "calculated" &&
    finite(v.epochMs) &&
    finite(w.hour) &&
    finite(w.minute) &&
    w.hour >= 0 &&
    w.hour < 24 &&
    w.minute >= 0 &&
    w.minute < 60
    ? { epochMs: v.epochMs, hour: w.hour, minute: w.minute }
    : null;
}
const pad = (value: number) => String(value).padStart(2, "0");
export function iso(date: Civil) {
  return (
    String(date.year).padStart(4, "0") +
    "-" +
    pad(date.month) +
    "-" +
    pad(date.day)
  );
}
export function dateInZone(instant: number, zone: string): Civil {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}
export function localTime(value: Event | null) {
  return value
    ? pad(value.hour % 12 || 12) +
        ":" +
        pad(value.minute) +
        (value.hour < 12 ? " AM" : " PM")
    : "—";
}
export function countdown(ms: number) {
  return formatCountdown(Math.max(0, Math.ceil(ms / 1000)));
}
export const months = [
  "Muharram",
  "Safar",
  "Rabi al-Awwal",
  "Rabi al-Thani",
  "Jumada al-Awwal",
  "Jumada al-Thani",
  "Rajab",
  "Sha'ban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qadah",
  "Dhu al-Hijjah",
];
export function hijriLabel(date: Civil | null) {
  return date
    ? date.day + " " + months[date.month - 1] + " " + date.year + " AH"
    : "Hijri date unavailable";
}
export function queryFor(location: Location, method: string, school: string) {
  const p = new URLSearchParams({ method, school, calendarMethod: "UAQ" });
  if (location.kind === "city") {
    p.set("city", location.city);
    p.set("country", location.country);
    if (location.cityId !== undefined) p.set("cityId", String(location.cityId));
  } else {
    p.set("latitude", String(location.latitude));
    p.set("longitude", String(location.longitude));
  }
  return p.toString();
}

export async function requestPrayerJson(path: string, signal: AbortSignal) {
  const response = await fetch(path, {
    signal,
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  const body: unknown = await response.json();
  return { ok: response.ok, body };
}
