"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Location } from "./location";

const timeoutMessage =
  "Location detection timed out. Choose a city or try again.";

export function useDeviceLocation(
  onChoose: (location: Location) => void,
  unavailableMessage: string,
) {
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const generation = useRef(0);
  const timer = useRef<number>(0);
  const invalidate = useCallback(() => {
    window.clearTimeout(timer.current);
    return ++generation.current;
  }, []);
  useEffect(
    () => () => {
      invalidate();
    },
    [invalidate],
  );

  const chooseManually = (location: Location) => {
    invalidate();
    setLocating(false);
    setLocationError("");
    onChoose(location);
  };
  const locate = () => {
    if (!navigator.geolocation) {
      setLocationError(unavailableMessage);
      return;
    }
    const request = invalidate();
    setLocating(true);
    setLocationError("");
    const finish = () => {
      if (request !== generation.current) return false;
      invalidate();
      setLocating(false);
      return true;
    };
    timer.current = window.setTimeout(() => {
      if (finish()) setLocationError(timeoutMessage);
    }, 10000);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!finish()) return;
        onChoose({
          kind: "coordinates",
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
        });
      },
      ({ code }) => {
        if (!finish()) return;
        setLocationError(
          code === 1
            ? "Location permission was denied. Choose a city or allow access in your browser."
            : code === 3
              ? timeoutMessage
              : "Your position is unavailable. Choose a city or try again.",
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };
  return { locating, locationError, chooseManually, locate };
}
