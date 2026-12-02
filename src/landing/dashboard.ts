"use client";

import { useEffect, useState } from "react";
import {
  dateInZone,
  iso,
  loadDashboard,
  type Dashboard,
  type Location,
} from "./data";

export function usePrayerDashboard(
  location: Location,
  method: string,
  school: string,
) {
  const [now, setNow] = useState(0);
  const [revision, setRevision] = useState(0);
  const key = JSON.stringify([location, method, school, revision]);
  const [result, setResult] = useState<{
    key: string;
    data: Dashboard | null;
    error: string;
  } | null>(null);
  const current = result?.key === key ? result : null;
  const data = current?.data ?? null;
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void loadDashboard(location, method, school, controller.signal).then(
      (value) => {
        if (!controller.signal.aborted)
          setResult({ key, data: value, error: "" });
      },
      (error: unknown) => {
        if (!controller.signal.aborted)
          setResult({
            key,
            data: null,
            error:
              error instanceof Error
                ? error.message
                : "Calculation unavailable",
          });
      },
    );
    return () => controller.abort();
  }, [location, method, school, key]);
  useEffect(() => {
    if (!data) return;
    const id = window.setInterval(() => {
      const time = Date.now();
      if (
        iso(dateInZone(time, data.zone)) !== iso(data.date) ||
        (data.next && data.next.event.epochMs <= time)
      ) {
        window.clearInterval(id);
        setRevision((value) => value + 1);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [data]);
  return {
    data,
    now,
    error: current?.error ?? "",
    refresh: () => setRevision((value) => value + 1),
  };
}

export function remainingSeconds(data: Dashboard | null, now: number) {
  return data?.next && now
    ? Math.max(0, Math.ceil((data.next.event.epochMs - now) / 1000))
    : null;
}

export function intervalSeconds(data: Dashboard | null, now: number) {
  if (!data?.next || !now) return null;
  const previous = Object.values(data.timings)
    .filter((event) => event && event.epochMs <= now)
    .sort((a, b) => (b?.epochMs ?? 0) - (a?.epochMs ?? 0))[0];
  return previous && data.next.event.epochMs > previous.epochMs
    ? (data.next.event.epochMs - previous.epochMs) / 1000
    : null;
}
