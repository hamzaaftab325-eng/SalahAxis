"use client";

import { useCallback, useState } from "react";
import type { Location } from "./location";

export function useDeviceLocation(
  onChoose: (location: Location) => void,
  unavailableMessage: string,
) {
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const locate = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError(unavailableMessage);
      return;
    }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        onChoose({
          kind: "coordinates",
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
        });
        setLocating(false);
      },
      () => {
        setLocationError(
          "Location permission or position unavailable. Choose a city instead.",
        );
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }, [onChoose, unavailableMessage]);
  return { locating, locationError, setLocationError, locate };
}
