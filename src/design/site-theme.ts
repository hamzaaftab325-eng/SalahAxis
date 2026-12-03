"use client";

import { useCallback, useSyncExternalStore } from "react";

const key = "salahaxis-appearance-v1";
const eventName = "salahaxis:appearance";
type Theme = "light" | "dark";
let fallback: Theme | null = null;
let memoryOnly = false;

function choice(): Theme | null {
  if (memoryOnly) return fallback;
  try {
    const value = localStorage.getItem(key);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return fallback;
  }
}

function snapshot(): Theme {
  return (
    choice() ??
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
  );
}

function synchronize() {
  document.documentElement.dataset.siteTheme = snapshot();
}

function subscribe(callback: () => void) {
  const media = matchMedia("(prefers-color-scheme: dark)");
  const update = () => {
    synchronize();
    callback();
  };
  media.addEventListener("change", update);
  window.addEventListener("storage", update);
  window.addEventListener(eventName, update);
  synchronize();
  return () => {
    media.removeEventListener("change", update);
    window.removeEventListener("storage", update);
    window.removeEventListener(eventName, update);
  };
}

function serverSnapshot(): Theme {
  return "light";
}

function setTheme(value: Theme | null) {
  fallback = value;
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    memoryOnly = false;
  } catch {
    memoryOnly = true;
  }
  synchronize();
  window.dispatchEvent(new Event(eventName));
}

export function useSiteTheme() {
  const theme = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const toggleTheme = useCallback(
    () => setTheme(snapshot() === "dark" ? "light" : "dark"),
    [],
  );
  const followSystem = useCallback(() => setTheme(null), []);
  return { dark: theme === "dark", toggleTheme, followSystem };
}

const motionKey = "salahaxis-motion-v1";
const motionEvent = "salahaxis:motion";
let motionFallback = true;
let motionMemoryOnly = false;

function motionSnapshot() {
  if (motionMemoryOnly) return motionFallback;
  try {
    return localStorage.getItem(motionKey) !== "off";
  } catch {
    return motionFallback;
  }
}

function subscribeMotion(callback: () => void) {
  window.addEventListener(motionEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(motionEvent, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useSiteMotion() {
  const motion = useSyncExternalStore(
    subscribeMotion,
    motionSnapshot,
    () => true,
  );
  const toggleMotion = useCallback(() => {
    motionFallback = !motionSnapshot();
    try {
      localStorage.setItem(motionKey, motionFallback ? "on" : "off");
      motionMemoryOnly = false;
    } catch {
      motionMemoryOnly = true;
    }
    window.dispatchEvent(new Event(motionEvent));
  }, []);
  return { motion, toggleMotion };
}
