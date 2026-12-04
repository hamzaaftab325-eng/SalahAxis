"use client";

import { Button } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { LocationPicker } from "@/product/location-picker";
import { useDeviceLocation } from "@/product/use-device-location";
import { Feedback } from "@/design/site-primitives";
import { Countdown } from "@/design/product";
import { iso, hijriLabel, type Location } from "@/product/prayer-data";
import { formatTime, type Settings, type Snapshot } from "@/prayer-times/data";
import { labels } from "@/prayer-times/content";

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
  const { locating, locationError, setLocationError, locate } =
    useDeviceLocation(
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
        </div>
        <a href="#preferences">Calculation settings</a>
      </div>
      <div className="pt-location-row">
        <LocationPicker
          location={location}
          actionLabel="Change city"
          onChoose={(v) => {
            changeLocation(v);
            setLocationError("");
          }}
        />
        <Button onClick={locate} disabled={locating}>
          <Icon name="locate" />
          {locating ? "Locating…" : "Detect my location"}
        </Button>
      </div>
      {locationError && <p role="status">{locationError}</p>}
      <div className="pt-today-grid">
        <article
          className="pt-countdown"
          aria-label="Next prayer countdown"
        >
          <div className="pt-countdown-top">
            <span>
              <Icon name="clock" /> Next obligatory prayer
            </span>
            <span>{localClock} · local time</span>
          </div>
          <Countdown
            variant="detailed"
            prayer={upcoming?.prayer ?? null}
            remainingSeconds={
              upcoming
                ? Math.max(
                    0,
                    Math.ceil((upcoming.event.epochMs - now) / 1000),
                  )
                : null
            }
            intervalSeconds={null}
            loading={!data && !error}
          />
          <div className="pt-countdown-bottom">
            <span>
              {upcoming ? formatTime(upcoming.event, settings.clock) : "—"}
              {upcoming && data && iso(upcoming.date) !== iso(data.date)
                ? " · Next day"
                : ""}
            </span>
            <span>{data?.zone ?? "Timezone unavailable"}</span>
          </div>
          <div className="pt-countdown-decoration" aria-hidden="true" />
        </article>
        <article
          className="sa-site-card pt-card pt-schedule"
          aria-label="Daily prayer schedule"
        >
          <div className="pt-date">
            <div>
              <Icon name="calendar" />
              <span>{dateLabel}</span>
            </div>
            <span>
              {hijriLabel(data?.row?.hijri ?? null)}
              {data?.row?.hijri ? " · Calculated" : ""}
            </span>
          </div>
          <div className="pt-prayer-list">
            {labels.map((p) => {
              const value = data?.row?.timings[p.name] ?? null;
              const isNext =
                upcoming?.prayer === p.name &&
                upcoming.event.epochMs === value?.epochMs;
              const nextDay =
                upcoming?.prayer === p.name &&
                !!value &&
                upcoming.event.epochMs > value.epochMs;
              const passed = !!value && now > 0 && value.epochMs < now;
              return (
                <div
                  key={p.name}
                  className="pt-prayer-row"
                  data-next={isNext}
                >
                  <Icon name={p.icon} />
                  <span>
                    <strong>{p.name}</strong>{" "}
                    <small lang="ar" dir="rtl">
                      {p.arabic}
                    </small>
                  </span>
                  <time>{formatTime(value, settings.clock)}</time>
                  <small>
                    {isNext
                      ? "Next"
                      : nextDay
                        ? "Next day"
                        : !value
                          ? "Unavailable"
                          : p.name === "Sunrise"
                            ? "Solar event"
                            : passed
                              ? "Time passed"
                              : "Upcoming"}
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
      {error ? (
        <Feedback tone="error" retry={refresh}>
          {error}
        </Feedback>
      ) : !data ? (
        <Feedback>Calculating local prayer times…</Feedback>
      ) : !data.row || !data.next ? (
        <div role="status">
          <p>
            Some calculated events or the next prayer are unavailable for
            this location and convention.
          </p>
          <Button onClick={refresh}>Retry calculation</Button>
        </div>
      ) : null}
      <p className="pt-notice">
        <Icon name="info" />
        Calculated guidance is not a substitute for local religious
        authority confirmation. Follow your local masjid’s timetable when
        appropriate.
      </p>
    </section>
  );
}
