"use client";

import { useEffect, useState } from "react";
import {
  decideHeading,
  normalizeHeading,
  shortestRotation,
  type HeadingSample,
  type HeadingMode,
} from "./orientation";

type Status =
  | "off"
  | "requesting"
  | "waiting"
  | "live"
  | "stabilizing"
  | "unavailable"
  | "denied"
  | "paused";
export type SensorDiagnostic = {
  count: number;
  accepted: number;
  eventType: string;
  alpha: number | null;
  beta: number | null;
  gamma: number | null;
  absolute: boolean;
  webkit: number | null;
  accuracy: number | null;
  screenAngle: number;
  reason: string;
};

type PermissionConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: (absolute?: boolean) => Promise<"granted" | "denied">;
};

export function useLiveHeading(motion: boolean) {
  const [mode, setMode] = useState<HeadingMode>("top");
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState<Status>("off");
  const [sample, setSample] = useState<HeadingSample | null>(null);
  const [calibration, setCalibration] = useState<number | null>(null);
  const [diagnostic, setDiagnostic] = useState<SensorDiagnostic | null>(null);

  async function start() {
    if (enabled || status === "requesting") return;
    setCalibration(null);
    setSample(null);
    setDiagnostic(null);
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

  function chooseMode(next: HeadingMode) {
    if (next === mode) return;
    setSample(null);
    setCalibration(null);
    setDiagnostic(null);
    if (enabled) setStatus("waiting");
    setMode(next);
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
    let invalidTimer = 0;
    let previous: HeadingSample | null = null;
    let pending: HeadingSample | null = null;
    let count = 0;
    let accepted = 0;
    let lastReport = -Infinity;
    let lastDecision = "";
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const invalidate = (next: Status) => {
      window.clearTimeout(invalidTimer);
      invalidTimer = 0;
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
      const screenAngle =
        window.screen.orientation?.angle ?? window.orientation ?? 0;
      const decision = decideHeading(event, screenAngle, mode);
      const value = decision.sample;
      count += 1;
      if (value) accepted += 1;
      const now = performance.now();
      if (now - lastReport >= 200 || decision.reason !== lastDecision) {
        lastReport = now;
        lastDecision = decision.reason;
        const webkit = event as DeviceOrientationEvent & {
          webkitCompassHeading?: number;
          webkitCompassAccuracy?: number;
        };
        setDiagnostic({
          count,
          accepted,
          eventType: event.type,
          alpha: event.alpha,
          beta: event.beta,
          gamma: event.gamma,
          absolute: event.absolute,
          webkit: webkit.webkitCompassHeading ?? null,
          accuracy: webkit.webkitCompassAccuracy ?? null,
          screenAngle,
          reason: decision.reason,
        });
      }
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
        if (hasAbsoluteSignal || (event.absolute && previous !== null)) {
          if (previous !== null && !invalidTimer) {
            // Hide the needle immediately, but avoid swapping the whole
            // instrument for a single bad frame. Never show a stale heading.
            cancelAnimationFrame(frame);
            frame = 0;
            pending = null;
            setSample(null);
            setStatus("stabilizing");
            invalidTimer = window.setTimeout(() => invalidate("paused"), 350);
          } else if (previous === null) {
            invalidate("paused");
          }
        }
        return;
      }
      window.clearTimeout(invalidTimer);
      invalidTimer = 0;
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
      clearTimeout(invalidTimer);
      window.removeEventListener("deviceorientationabsolute", receive);
      window.removeEventListener("deviceorientation", receive);
      document.removeEventListener("visibilitychange", visibility);
      window.screen.orientation?.removeEventListener("change", orientation);
      window.removeEventListener("orientationchange", orientation);
    };
  }, [enabled, motion, mode]);

  return {
    enabled,
    mode,
    chooseMode,
    status,
    sample,
    diagnostic,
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
