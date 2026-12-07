"use client";

import { useEffect, useState } from "react";
import {
  normalizeHeading,
  readHeading,
  shortestRotation,
  type HeadingSample,
} from "./orientation";

type Status =
  | "off"
  | "requesting"
  | "waiting"
  | "live"
  | "unavailable"
  | "denied"
  | "paused";
type PermissionConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: (absolute?: boolean) => Promise<"granted" | "denied">;
};

export function useLiveHeading(motion: boolean) {
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState<Status>("off");
  const [sample, setSample] = useState<HeadingSample | null>(null);
  const [calibration, setCalibration] = useState<number | null>(null);

  async function start() {
    if (enabled || status === "requesting") return;
    setCalibration(null);
    setSample(null);
    if (!window.isSecureContext || !("DeviceOrientationEvent" in window)) {
      setStatus("unavailable");
      return;
    }
    setStatus("requesting");
    try {
      const constructor =
        window.DeviceOrientationEvent as PermissionConstructor;
      if (
        constructor.requestPermission &&
        (await constructor.requestPermission(true)) !== "granted"
      ) {
        setStatus("denied");
        return;
      }
      setStatus("waiting");
      setEnabled(true);
    } catch {
      setStatus("denied");
    }
  }

  function stop() {
    setEnabled(false);
    setStatus("off");
    setSample(null);
    setCalibration(null);
  }

  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    let timeout = 0;
    let previous: HeadingSample | null = null;
    let pending: HeadingSample | null = null;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const invalidate = (next: Status) => {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = null;
      pending = null;
      setSample(null);
      setCalibration(null);
      setStatus(next);
    };
    const expire = () => {
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => invalidate("unavailable"), 4000);
    };
    const receive = (event: DeviceOrientationEvent) => {
      if (document.hidden) return;
      const value = readHeading(
        event,
        window.screen.orientation?.angle ?? window.orientation ?? 0,
      );
      // Relative-only events must not interrupt a valid absolute stream.
      if (!value) {
        const hasAbsoluteSignal =
          (event.absolute &&
            event.alpha !== null &&
            Number.isFinite(event.alpha)) ||
          ("webkitCompassHeading" in event &&
            typeof event.webkitCompassHeading === "number" &&
            Number.isFinite(event.webkitCompassHeading));
        // Null-only events commonly occur on desktops without a compass.
        // Keep waiting for a real sample rather than reporting a tilted device.
        if (hasAbsoluteSignal || (event.absolute && previous !== null))
          invalidate("paused");
        return;
      }
      expire();
      if (previous && previous.source !== value.source) {
        setCalibration(null);
        previous = null;
      }
      const smoothing = motion && !preference.matches ? 0.75 : 1;
      pending = {
        source: value.source,
        heading: previous
          ? normalizeHeading(
              previous.heading +
                shortestRotation(previous.heading, value.heading) * smoothing,
            )
          : value.heading,
      };
      previous = pending;
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          setSample(pending);
          setStatus("live");
        });
    };
    const visibility = () => {
      invalidate(document.hidden ? "paused" : "waiting");
      expire();
    };
    const orientation = () => {
      invalidate("paused");
      expire();
    };
    expire();
    window.addEventListener("deviceorientationabsolute", receive);
    window.addEventListener("deviceorientation", receive);
    document.addEventListener("visibilitychange", visibility);
    window.screen.orientation?.addEventListener("change", orientation);
    window.addEventListener("orientationchange", orientation);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      window.removeEventListener("deviceorientationabsolute", receive);
      window.removeEventListener("deviceorientation", receive);
      document.removeEventListener("visibilitychange", visibility);
      window.screen.orientation?.removeEventListener("change", orientation);
      window.removeEventListener("orientationchange", orientation);
    };
  }, [enabled, motion]);

  return {
    enabled,
    status,
    sample,
    calibrated: sample !== null && calibration !== null,
    heading: sample
      ? normalizeHeading(sample.heading + (calibration ?? 0))
      : null,
    start,
    stop,
    calibrate: () => {
      if (sample && status === "live") setCalibration(-sample.heading);
    },
    clearCalibration: () => setCalibration(null),
  };
}
