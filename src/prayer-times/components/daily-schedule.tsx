"use client";

import { Button } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { LocationPicker } from "@/product/location-picker";
import { useDeviceLocation } from "@/product/use-device-location";
import { Feedback } from "@/design/site-primitives";
import { formatCountdown } from "@/product/countdown";
import { iso, hijriLabel, type Location } from "@/product/prayer-data";
import { formatTime, type Settings, type Snapshot } from "@/prayer-times/data";
import { labels, methodDefaults } from "@/prayer-times/content";
import { dailyEventState, countdownProgress } from "../presentation";

export function DailySchedule({
  data,
  now,
  settings,
  location,
  error,
  refresh,
  changeLocation,
}: {
  data: Snapshot | null;
  now: number;
  settings: Settings;
  location: Location;
  error: string;
  refresh: () => void;
  changeLocation: (location: Location) => void;
}) {
  const dateLabel = data
    ? new Intl.DateTimeFormat("en-GB", {
        dateStyle: "full",
        timeZone: "UTC",
      }).format(new Date(iso(data.date) + "T00:00:00Z"))
    : "Awaiting local date";
  const next = data?.next;
  const upcoming = next && now && next.event.epochMs > now ? next : null;
  const nextDate = upcoming ? iso(upcoming.date) : null;
  const nextDay = !!nextDate && !!data && nextDate !== iso(data.date);
  const nextDateLabel = nextDate
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(nextDate + "T00:00:00Z"))
    : "—";
  const nextArabic = labels.find(
    (label) => label.name === upcoming?.prayer,
  )?.arabic;
  const loading = !data && !error;
  const remaining = upcoming
    ? Math.max(0, Math.ceil((upcoming.event.epochMs - now) / 1000))
    : null;
  const progress = countdownProgress(data, now);
  const localClock =
    data && now
      ? new Intl.DateTimeFormat("en-GB", {
          timeZone: data.zone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: settings.clock === "12",
        }).format(now)
      : "—";
  const { locating, locationError, chooseManually, locate } = useDeviceLocation(
    changeLocation,
    "Device location is unavailable. Choose a city.",
  );
  return (
    <section
      className="pt-today sa-schedule-panel"
      id="today"
      aria-labelledby="pt-today-title"
    >
      <div className="pt-heading">
        <div>
          <p className="lp-eyebrow">Your day at a glance</p>
          <h2 id="pt-today-title">Today’s prayer times</h2>
          <p>
            Local Salah times, calculated for your location and preferences.
          </p>
        </div>
      </div>
      <div className="pt-location-row">
        <LocationPicker
          location={location}
          actionLabel="Change city"
          searchResults
          onChoose={chooseManually}
        />
        <Button
          className="pt-detect"
          onClick={locate}
          disabled={locating}
          aria-label={locating ? "Locating…" : "Detect my location"}
          title="Detect my location"
        >
          <Icon name="locate" />
          <span className="pt-detect-label">
            {locating ? "Locating…" : "Detect my location"}
          </span>
          <span className="pt-detect-short" aria-hidden="true">
            {locating ? "Wait…" : "Detect"}
          </span>
        </Button>
      </div>
      {locationError && <p role="status">{locationError}</p>}
      <div className="pt-today-grid">
        <article
          className="pt-countdown"
          aria-label="Next prayer countdown"
          aria-busy={loading}
        >
          <div className="pt-countdown-top">
            <span>
              <Icon name="clock" /> Next obligatory prayer
            </span>
            <span>{localClock} · local time</span>
          </div>
          <div
            className="pt-countdown-body"
            data-state={
              remaining !== null ? "ready" : loading ? "loading" : "unavailable"
            }
          >
            <div className="pt-next-prayer">
              <p className="pt-next-name">
                {upcoming?.prayer ?? (loading ? "Loading…" : "Unavailable")}
              </p>
              <span className="pt-next-arabic" lang="ar" dir="rtl">
                {nextArabic ?? "—"}
              </span>
            </div>
            <div className="pt-countdown-dial">
              <svg viewBox="0 0 200 200" aria-hidden="true">
                <circle className="pt-dial-track" cx="100" cy="100" r="91" />
                {progress !== null && (
                  <circle
                    className="pt-dial-value"
                    cx="100"
                    cy="100"
                    r="91"
                    pathLength="100"
                    strokeDasharray={progress * 100 + " 100"}
                    transform="rotate(-90 100 100)"
                  />
                )}
              </svg>
              <div className="pt-dial-content">
                <time>
                  {remaining === null ? "—:—:—" : formatCountdown(remaining)}
                </time>
                <span className="pt-digits">Time remaining</span>
              </div>
            </div>
          </div>
          <div className="pt-countdown-bottom">
            <span className="pt-next-event">
              {upcoming ? formatTime(upcoming.event, settings.clock) : "—"}
              {upcoming ? (nextDay ? " · Next day" : " · Today") : ""}
            </span>
            <span className="pt-next-date" data-date={nextDate ?? undefined}>
              {nextDateLabel}
            </span>
            <span className="pt-timezone">
              {data?.zone ?? (loading ? "—" : "Timezone unavailable")}
            </span>
          </div>
          <div className="pt-countdown-decoration" aria-hidden="true" />
        </article>
        <article
          className="sa-site-card pt-card pt-schedule"
          aria-label="Daily prayer schedule"
          aria-busy={loading}
        >
          <div className="pt-date">
            <div>
              <Icon name="calendar" />
              <span>{dateLabel}</span>
            </div>
            <span>
              {loading ? "—" : hijriLabel(data?.row?.hijri ?? null)}
              {data?.row?.hijri ? " · Calculated" : ""}
            </span>
          </div>
          <div className="pt-prayer-list">
            {labels.map((p) => {
              const value = data?.row?.timings[p.name] ?? null;
              const state = dailyEventState(p.name, data, now);
              return (
                <div
                  key={p.name}
                  className="pt-prayer-row"
                  data-prayer={p.name}
                  data-next={state === "Next"}
                  data-state={state || (loading ? "loading" : "error")}
                >
                  <Icon name={p.icon} />
                  <span>
                    <strong>{p.name}</strong>{" "}
                    <small lang="ar" dir="rtl">
                      {p.arabic}
                    </small>
                  </span>
                  <time>{formatTime(value, settings.clock)}</time>
                  <small className="pt-row-status">
                    {state === "Next" ? "Next prayer" : state}
                  </small>
                </div>
              );
            })}
          </div>
          <a className="pt-timetable-link" href="#timetable">
            View full timetable
          </a>
        </article>
      </div>
      <div
        className="pt-applied-settings"
        aria-label="Applied calculation preferences"
      >
        <a href="#pt-method">
          <Icon name="settings" />
          <span>
            <small>Calculation method</small>
            <strong>
              {methodDefaults.find((method) => method.id === settings.method)
                ?.name ?? "Method " + settings.method}
            </strong>
          </span>
        </a>
        <a href="#pt-school">
          <Icon name="clock" />
          <span>
            <small>Asr convention</small>
            <strong>{settings.school === "1" ? "Hanafi" : "Standard"}</strong>
          </span>
        </a>
        <a href="#pt-clock">
          <Icon name="calendar" />
          <span>
            <small>Time format</small>
            <strong>{settings.clock}-hour</strong>
          </span>
        </a>
      </div>
      {error ? (
        <Feedback tone="error" retry={refresh}>
          {error}
        </Feedback>
      ) : !data ? (
        <Feedback>Calculating local prayer times…</Feedback>
      ) : !data.row || !data.next ? (
        <div role="status">
          <p>
            Some calculated events or the next prayer are unavailable for this
            location and convention.
          </p>
          <Button onClick={refresh}>Retry calculation</Button>
        </div>
      ) : (
        <Feedback tone="success">
          Calculated for your selected location and preferences.
        </Feedback>
      )}
      <p className="pt-notice">
        <Icon name="info" />
        Calculated guidance is not a substitute for local religious authority
        confirmation. Follow your local masjid’s timetable when appropriate.
      </p>
    </section>
  );
}
