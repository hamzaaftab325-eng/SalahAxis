"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { loadDaily, loadNext, type Dashboard } from "./data";
import { dateInZone, iso, type Location } from "@/product/prayer-data";
import { usePrayerClock, usePrayerRefresh } from "@/product/use-prayer-clock";

type Result<T> = {
  selection: string;
  revision: number;
  value: T | null;
  error: string;
};

function requestError(error: unknown, label: string) {
  return error instanceof DOMException && error.name === "TimeoutError"
    ? label + " timed out."
    : label + " unavailable.";
}

export function usePrayerDashboard(
  location: Location,
  method: string,
  school: string,
) {
  const { now, setNow } = usePrayerClock();
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  const selection = JSON.stringify([location, method, school]);
  const [daily, setDaily] = useState<Result<Omit<Dashboard, "next">> | null>(
    null,
  );
  const [next, setNext] = useState<Result<Dashboard["next"]> | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void loadDaily(location, method, school, signal).then(
      (value) => {
        if (signal.aborted) return;
        setNow(Date.now());
        setDaily({ selection, revision, value, error: "" });
      },
      (error: unknown) => {
        if (signal.aborted) return;
        setDaily((previous) => ({
          selection,
          revision,
          value: previous?.selection === selection ? previous.value : null,
          error: requestError(error, "Prayer times request"),
        }));
      },
    );
    void loadNext(location, method, school, signal).then(
      (value) => {
        if (!signal.aborted) setNext({ selection, revision, value, error: "" });
      },
      (error: unknown) => {
        if (!signal.aborted)
          setNext({
            selection,
            revision,
            value: null,
            error: requestError(error, "Countdown request"),
          });
      },
    );
    return () => controller.abort();
  }, [location, method, school, selection, revision, setNow]);

  const matchedDaily = daily?.selection === selection ? daily : null;
  const latestNext =
    next?.selection === selection && next.revision === revision ? next : null;
  const dailyPending = matchedDaily?.revision !== revision;
  const dailyValue = matchedDaily?.value ?? null;
  const currentDaily =
    dailyValue &&
    (!now || iso(dateInZone(now, dailyValue.zone)) === iso(dailyValue.date))
      ? dailyValue
      : null;
  const nextValue = latestNext?.value ?? null;
  const upcoming =
    nextValue && (!now || nextValue.event.epochMs > now) ? nextValue : null;
  const schedule = useMemo(
    () => currentDaily && { ...currentDaily, next: upcoming },
    [currentDaily, upcoming],
  );
  // Watch the last known event even when the display hides an expired value.
  const refreshClock = useMemo(
    () => dailyValue && { ...dailyValue, next: nextValue },
    [dailyValue, nextValue],
  );
  usePrayerRefresh(refreshClock, refresh);
  const error = dailyPending
    ? ""
    : matchedDaily?.error || latestNext?.error || "";
  const loading = !currentDaily && !error;
  const updating = Boolean(currentDaily && (dailyPending || !latestNext));
  const stale = Boolean(currentDaily && !dailyPending && matchedDaily?.error);
  return { data: schedule, now, error, loading, updating, stale, refresh };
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
