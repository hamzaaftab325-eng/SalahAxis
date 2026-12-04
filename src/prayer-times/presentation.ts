import { prayers } from "@/product/prayer-data";
import type { schedule, Snapshot } from "./data";

export function dailyEventState(
  name: (typeof schedule)[number],
  data: Snapshot | null,
  now: number,
) {
  if (!data) return "";
  const value = data.row?.timings[name];
  if (!value) return "Unavailable";
  const next = data.next;
  if (next?.prayer === name && next.event.epochMs > now) {
    if (next.event.epochMs === value.epochMs) return "Next";
    if (next.event.epochMs > value.epochMs) return "Next day";
  }
  if (name === "Sunrise") return "Solar event";
  return now > 0 && value.epochMs < now ? "Time passed" : "Upcoming";
}

// Do not invent an interval when the previous obligatory prayer is unknown.
export function countdownProgress(data: Snapshot | null, now: number) {
  if (!data?.row || !data.next || now <= 0) return null;
  const end = data.next.event.epochMs;
  if (end <= now) return null;
  const previous = prayers
    .map((name) => data.row?.timings[name]?.epochMs)
    .filter(
      (value): value is number => typeof value === "number" && value <= now,
    )
    .sort((a, b) => b - a)[0];
  if (previous === undefined || previous >= end) return null;
  return Math.max(0, Math.min(1, (now - previous) / (end - previous)));
}

export function daylightDuration(data: Snapshot | null) {
  const rise = data?.row?.timings.Sunrise;
  const set = data?.row?.timings.Sunset;
  if (!rise || !set) return null;
  const minutes = Math.round((set.epochMs - rise.epochMs) / 60_000);
  return minutes >= 0 && minutes <= 1440 ? minutes : null;
}
