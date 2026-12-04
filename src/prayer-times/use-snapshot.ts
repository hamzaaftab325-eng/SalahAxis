"use client";

import { useCallback, useEffect, useState } from "react";
import type { Location } from "@/product/prayer-data";
import { usePrayerClock, usePrayerRefresh } from "@/product/use-prayer-clock";
import {
  parameters,
  today,
  type Settings,
  type Snapshot,
} from "@/prayer-times/data";

export function useSnapshot(location: Location, settings: Settings) {
  const query = parameters(location, settings);
  const { now, setNow } = usePrayerClock();
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  const key = JSON.stringify([location, query, revision]);
  const [result, setResult] = useState<{
    key: string;
    data: Snapshot | null;
    error: string;
  } | null>(null);
  const data = result?.key === key ? result.data : null;
  useEffect(() => {
    const controller = new AbortController();
    void today(location, query, controller.signal).then(
      (value) => {
        if (!controller.signal.aborted) {
          setNow(Date.now());
          setResult({ key, data: value, error: "" });
        }
      },
      () => {
        if (!controller.signal.aborted)
          setResult({
            key,
            data: null,
            error: "Calculation unavailable. Check the location and settings.",
          });
      },
    );
    return () => controller.abort();
  }, [key, location, query, setNow]);
  usePrayerRefresh(data, refresh);
  return {
    data,
    now,
    query,
    requestKey: key,
    error: result?.key === key ? result.error : "",
    refresh,
  };
}
