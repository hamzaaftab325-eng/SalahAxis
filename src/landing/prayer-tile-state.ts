import { localTime } from "@/product/prayer-data";
import type { Dashboard } from "./data";

export type TileName =
  | "Fajr"
  | "Sunrise"
  | "Dhuhr"
  | "Asr"
  | "Maghrib"
  | "Isha";

export function prayerTileState(
  name: TileName,
  data: Dashboard | null,
  now: number,
  error: string,
) {
  if (!data) {
    return { state: error ? "error" : "loading", status: "", time: "—" };
  }
  const event = data.timings[name];
  const next = data.next?.prayer === name ? data.next.event : null;
  const time = localTime(event);
  if (!event) return { state: "unavailable", status: "Unavailable", time };
  if (next && next.epochMs === event.epochMs && (!now || next.epochMs > now))
    return { state: "next", status: "Next prayer", time };
  if (next && next.epochMs > event.epochMs && (!now || next.epochMs > now))
    return {
      state: "next-day",
      status: "Next day: " + localTime(next),
      time,
    };
  if (name === "Sunrise")
    return { state: "solar", status: "Solar event", time };
  return now > 0 && event.epochMs < now
    ? { state: "past", status: "Time passed", time }
    : { state: "upcoming", status: "Upcoming", time };
}
