"use client";

import { useEffect, useState } from "react";
import { dateInZone, iso, type Civil, type Event } from "./prayer-data";

type RefreshableSchedule = {
  date: Civil;
  zone: string;
  next: { event: Event } | null;
};

export function usePrayerClock() {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return { now, setNow };
}

export function usePrayerRefresh(
  data: RefreshableSchedule | null,
  refresh: () => void,
) {
  useEffect(() => {
    if (!data) return;
    const id = window.setInterval(() => {
      const time = Date.now();
      if (
        iso(dateInZone(time, data.zone)) !== iso(data.date) ||
        (data.next && data.next.event.epochMs <= time)
      ) {
        window.clearInterval(id);
        refresh();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [data, refresh]);
}
