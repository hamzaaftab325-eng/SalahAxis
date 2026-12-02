"use client";

import { useEffect, useState } from "react";
import {
  countdown,
  dateInZone,
  hijriLabel,
  iso,
  loadDashboard,
  localTime,
  prayers,
  type Dashboard,
  type Location,
} from "./data";
import { Icon } from "./icons";
type Props = {
  data: Dashboard | null;
  now: number;
  error: string;
  location: Location;
  setLocation: (v: Location) => void;
  method: string;
  setMethod: (v: string) => void;
  school: string;
  setSchool: (v: string) => void;
  refresh: () => void;
};
export function useDashboard(
  location: Location,
  method: string,
  school: string,
) {
  const [now, setNow] = useState(0),
    [revision, setRevision] = useState(0);
  const key = JSON.stringify([location, method, school, revision]);
  const [result, setResult] = useState<{
    key: string;
    data: Dashboard | null;
    error: string;
  }>({ key: "", data: null, error: "" });
  const current = result.key === key ? result : null;
  const data = current?.data ?? null;
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void loadDashboard(location, method, school, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key, data, error: "" });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted)
          setResult({
            key,
            data: null,
            error:
              error instanceof Error
                ? error.message
                : "Calculation unavailable",
          });
      });
    return () => controller.abort();
  }, [key, location, method, school]);
  useEffect(() => {
    if (!data) return;
    const timer = window.setInterval(() => {
      const time = Date.now();
      if (
        iso(dateInZone(time, data.zone)) !== iso(data.date) ||
        (data.next && data.next.event.epochMs <= time)
      )
        setRevision((v) => v + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [data]);
  return {
    data,
    now,
    error: current?.error ?? "",
    refresh: () => setRevision((v) => v + 1),
  };
}
const prayerIcons = ["sunrise", "sun", "cloudsun", "sunset", "moon"];
export function DashboardPanel({
  data,
  now,
  error,
  location,
  setLocation,
  method,
  setMethod,
  school,
  setSchool,
  refresh,
}: Props) {
  const [locationError, setLocationError] = useState("");
  const [locating, setLocating] = useState(false);
  const [city, setCity] = useState("Islamabad");
  const [country, setCountry] = useState("PK");
  const title =
    location.kind === "city"
      ? location.city +
        ", " +
        (location.country === "PK" ? "Pakistan" : location.country)
      : "Current coordinates";
  const remaining =
    data?.next && now ? Math.max(0, data.next.event.epochMs - now) : null;
  const prior =
    data?.next && now
      ? Object.values(data.timings)
          .filter((e) => e && e.epochMs < now)
          .sort((a, b) => (b?.epochMs ?? 0) - (a?.epochMs ?? 0))[0]
      : null;
  const progress =
    remaining !== null && prior && data?.next
      ? Math.max(
          0,
          Math.min(
            1,
            1 - remaining / (data.next.event.epochMs - prior.epochMs),
          ),
        )
      : 0;
  const sunrise = data?.timings.Sunrise ?? null,
    sunset = data?.timings.Sunset ?? null;
  const daylight =
    sunrise &&
    sunset &&
    sunset.epochMs > sunrise.epochMs &&
    now >= sunrise.epochMs &&
    now <= sunset.epochMs
      ? (now - sunrise.epochMs) / (sunset.epochMs - sunrise.epochMs)
      : null;
  function locate() {
    if (!navigator.geolocation) {
      setLocationError("Location is not available in this browser.");
      return;
    }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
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
  }
  return (
    <section
      className="home-dashboard"
      id="prayer-times"
      aria-labelledby="daily-title"
      data-home-reveal
    >
      <div className="home-dash-header">
        <details className="home-location-picker">
          <summary className="home-location" aria-label="Change location">
            <Icon name="pin" />
            <div>
              <strong>{title}</strong>
              <p>
                {data
                  ? iso(data.date) + " · " + hijriLabel(data.hijri)
                  : "Local calculation"}{" "}
              </p>
            </div>
            <Icon name="chevron" className="home-location-chevron" />
          </summary>
          <div className="home-location-popover">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setLocationError("");
                setLocation({
                  kind: "city",
                  city: city.trim(),
                  country: country.toUpperCase(),
                });
              }}
            >
              <label>
                City
                <input
                  required
                  maxLength={200}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </label>
              <label>
                Country code
                <input
                  required
                  pattern="[A-Za-z]{2}"
                  maxLength={2}
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                />
              </label>
              <button type="submit" className="home-button home-primary">
                Calculate
              </button>
              <button
                type="button"
                className="home-button home-outline"
                disabled={locating}
                onClick={locate}
              >
                <Icon name="locate" />
                {locating ? "Locating…" : "Use my location"}
              </button>
            </form>
            {locationError && <p role="status">{locationError}</p>}
            <p>
              City lookup uses our offline dataset. Coordinates are requested
              only with your permission.
            </p>
          </div>
        </details>
        <div className="home-preferences">
          <label>
            <Icon name="settings" />
            <span id="home-calculation-label">Calculation</span>
            <select
              aria-labelledby="home-calculation-label"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
            >
              <option value="1">Karachi</option>
              <option value="3">Muslim World League</option>
              <option value="2">ISNA</option>
              <option value="5">Egyptian</option>
            </select>
          </label>
          <label>
            <Icon name="mosque" />
            <span id="home-asr-label">Asr</span>
            <select
              aria-labelledby="home-asr-label"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
            >
              <option value="1">Hanafi</option>
              <option value="0">Standard</option>
            </select>
          </label>
        </div>
      </div>
      <div className="home-prayer-grid">
        <div className="home-countdown">
          <div className="home-dial">
            <svg viewBox="0 0 220 220" aria-hidden="true">
              <defs>
                <linearGradient id="countdown-gold" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#fff6d2" />
                  <stop offset=".45" stopColor="#ffe39a" />
                  <stop offset="1" stopColor="#c99b47" />
                </linearGradient>
                <linearGradient id="countdown-rim" x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="#99c4ac" />
                  <stop offset=".45" stopColor="#266b56" />
                  <stop offset="1" stopColor="#0b3b32" />
                </linearGradient>
              </defs>
              <circle
                cx="110"
                cy="110"
                r="103"
                fill="none"
                stroke="url(#countdown-rim)"
                strokeWidth="10"
              />
              <circle
                cx="110"
                cy="110"
                r="93"
                fill="none"
                stroke="#e5d3a5"
                strokeOpacity=".55"
                strokeWidth="3"
                pathLength="120"
                strokeDasharray=".35 1.65"
              />
              <circle
                cx="110"
                cy="110"
                r="97"
                fill="none"
                stroke="#b6d7c1"
                strokeOpacity=".5"
              />
              <circle
                className="home-dial-progress"
                cx="110"
                cy="110"
                r="103"
                fill="none"
                stroke="url(#countdown-gold)"
                strokeWidth="9"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray={progress * 100 + " " + (100 - progress * 100)}
                opacity={progress > 0 ? 1 : 0}
                transform="rotate(-90 110 110)"
              />
            </svg>
            <div className="home-dial-content">
              <Icon name="mosque" />
              <span>Next prayer</span>
              <strong>{data?.next?.prayer ?? "—"}</strong>
              <time aria-label="Time remaining">
                {remaining === null ? "--:--:--" : countdown(remaining)}
              </time>
              <small>HRS · MIN · SEC</small>
            </div>
          </div>
        </div>
        <div className="home-timing-block">
          <h2 id="daily-title">
            <Icon name="calendar" /> Today’s prayer times
          </h2>
          {error ? (
            <div className="home-error" role="status">
              <p>Calculation unavailable: {error.replaceAll("-", " ")}.</p>
              <button
                type="button"
                className="home-button home-outline"
                onClick={refresh}
              >
                Retry calculation
              </button>
            </div>
          ) : !data ? (
            <p className="home-loading" role="status">
              Calculating local prayer times…
            </p>
          ) : null}
          <div className="home-times">
            {prayers.map((p, i) => (
              <div
                key={p}
                className="home-time"
                data-next={
                  data?.next?.prayer === p &&
                  data.next.event.epochMs === data.timings[p]?.epochMs
                    ? "true"
                    : "false"
                }
              >
                <Icon name={prayerIcons[i] ?? "clock"} />
                <span>{p}</span>
                <strong>{localTime(data?.timings[p] ?? null)}</strong>
              </div>
            ))}
          </div>
          <div className="home-solar">
            <svg
              viewBox="0 0 600 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="home-mountain-back"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop stopColor="#b7ac8d" stopOpacity=".72" />
                  <stop offset="1" stopColor="#b7ac8d" stopOpacity="0" />
                </linearGradient>
                <linearGradient
                  id="home-mountain-front"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop stopColor="#648475" stopOpacity=".65" />
                  <stop offset="1" stopColor="#648475" stopOpacity="0" />
                </linearGradient>
                <radialGradient id="home-sun-glow">
                  <stop stopColor="#fff1b6" stopOpacity=".95" />
                  <stop offset="1" stopColor="#f2ba51" stopOpacity="0" />
                </radialGradient>
              </defs>
              <path
                d="M0 78 44 68 81 46 107 53 147 72 200 67 242 82 290 75 334 69 386 79 434 69 480 76 530 51 557 62 600 77V100H0Z"
                fill="url(#home-mountain-back)"
              />
              <path
                d="M0 86 48 78 91 57 106 64 155 82 216 80 259 91 317 83 372 88 429 83 488 87 541 62 562 74 600 84V100H0Z"
                fill="url(#home-mountain-front)"
              />
              <path
                d="M10 85 Q300 -50 590 85"
                fill="none"
                stroke="#b48b45"
                strokeWidth="2"
                strokeDasharray="3 7"
              />
              <path d="M10 85H590" stroke="#b48b45" strokeOpacity=".3" />
              {daylight !== null && (
                <g>
                  <circle
                    cx={10 + 580 * daylight}
                    cy={85 - 270 * daylight * (1 - daylight)}
                    r="25"
                    fill="url(#home-sun-glow)"
                  />
                  <circle
                    cx={10 + 580 * daylight}
                    cy={85 - 270 * daylight * (1 - daylight)}
                    r="7"
                    fill="#e5b547"
                    stroke="#fff0c8"
                    strokeWidth="3"
                  />
                </g>
              )}
            </svg>
            <div className="home-solar-labels">
              {[
                ["Sunrise", "Sunrise"],
                ["Solar noon", "Dhuhr"],
                ["Sunset", "Sunset"],
              ].map(([label, field]) => (
                <div key={label}>
                  <span>{label}</span>
                  <strong>
                    {localTime(
                      data?.timings[field as "Sunrise" | "Dhuhr" | "Sunset"] ??
                        null,
                    )}
                  </strong>
                </div>
              ))}
            </div>
            <small>
              Illustrative daylight arc · position follows elapsed daylight.
            </small>
          </div>
        </div>
      </div>
      <div className="home-dash-foot">
        <span>
          Calculated, not authority-confirmed ·{" "}
          {data?.zone ?? "Timezone resolved by SalahAxis"}
        </span>
        {data && (
          <a href={"/api-viewer?request=" + encodeURIComponent(data.path)}>
            View formatted calculation <Icon name="arrow" />
          </a>
        )}
      </div>
    </section>
  );
}
