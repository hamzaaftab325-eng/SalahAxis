"use client";

import Link from "next/link";
import { Button, Select } from "@/design/components";
import { Icon, type IconName } from "@/design/product-icons";
import { LocationPicker } from "@/product/location-picker";
import { useDeviceLocation } from "@/product/use-device-location";
import { Feedback } from "@/design/site-primitives";
import { Stack } from "@/design/layouts";
import { Countdown } from "@/design/product";
import {
  iso,
  queryFor,
  hijriLabel,
  localTime,
  countdown,
  type Location,
} from "@/product/prayer-data";
import { type Dashboard } from "@/landing/data";
import { intervalSeconds, remainingSeconds } from "@/landing/dashboard";
import { viewer } from "@/product/api-link";

const schedule: readonly {
  name: "Fajr" | "Sunrise" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";
  icon: IconName;
}[] = [
  { name: "Fajr", icon: "dawn" },
  { name: "Sunrise", icon: "sunrise" },
  { name: "Dhuhr", icon: "sun" },
  { name: "Asr", icon: "afternoon" },
  { name: "Maghrib", icon: "sunset" },
  { name: "Isha", icon: "moon" },
];

export function PrayerPanel({
  data,
  now,
  error,
  refresh,
  location,
  setLocation,
  method,
  setMethod,
  school,
  setSchool,
}: {
  data: Dashboard | null;
  now: number;
  error: string;
  refresh: () => void;
  location: Location;
  setLocation: (value: Location) => void;
  method: string;
  setMethod: (value: string) => void;
  school: string;
  setSchool: (value: string) => void;
}) {
  const { locating, locationError, setLocationError, locate } =
    useDeviceLocation(
      setLocation,
      "Location is not available in this browser.",
    );
  const monthly = data
    ? "/v1/calendar" +
      (location.kind === "city" ? "ByCity" : "") +
      "/" +
      data.date.year +
      "/" +
      data.date.month +
      "?" +
      queryFor(location, method, school)
    : null;
  const dateLabel = data
    ? new Intl.DateTimeFormat("en-GB", {
        dateStyle: "full",
        timeZone: "UTC",
      }).format(new Date(iso(data.date) + "T00:00:00Z"))
    : "Local date unavailable";
  return (
    <section
      id="prayer-times"
      className="sa-container lp-prayer sa-schedule-panel"
      aria-labelledby="lp-prayer-title"
    >
      <div className="lp-prayer-heading">
        <div>
          <p className="lp-eyebrow">Your day at a glance</p>
          <h2 id="lp-prayer-title">Today’s Prayer Times</h2>
          <p>
            Find your daily prayer schedule based on your location and preferred
            calculation method.
          </p>
        </div>
        <div className="lp-dates">
          <span>
            <Icon name="calendar" />
            {dateLabel}
          </span>
          <span>
            <Icon name="moon" />
            {hijriLabel(data?.hijri ?? null)}
            {data?.hijri && <small>Calculated</small>}
          </span>
        </div>
      </div>
      <div className="lp-selectors">
        <LocationPicker
          location={location}
          onChoose={(value) => {
            setLocationError("");
            setLocation(value);
          }}
        />
        <label className="lp-select">
          <span className="lp-visually-hidden">Calculation method</span>
          <Select
            value={method}
            onChange={(event) => setMethod(event.target.value)}
          >
            <option value="3">Method: Muslim World League</option>
            <option value="1">Method: Karachi</option>
            <option value="2">Method: ISNA</option>
            <option value="5">Method: Egyptian</option>
          </Select>
        </label>
        <label className="lp-select">
          <span className="lp-visually-hidden">Asr convention</span>
          <Select
            value={school}
            onChange={(event) => setSchool(event.target.value)}
          >
            <option value="0">Asr: Standard (Shafi’i)</option>
            <option value="1">Asr: Hanafi</option>
          </Select>
        </label>
        <Button className="lp-outline" disabled={locating} onClick={locate}>
          <Icon name="locate" />
          {locating ? "Locating…" : "Detect my location"}
        </Button>
      </div>
      {locationError && (
        <p className="lp-feedback" role="status">
          {locationError}
        </p>
      )}
      {error ? (
        <Feedback tone="error" retry={refresh}>
          Calculation unavailable. Check your selected location and settings.
        </Feedback>
      ) : !data ? (
        <Feedback>Calculating local prayer times…</Feedback>
      ) : null}
      <div className="lp-prayer-body">
        <div className="lp-prayer-instrument">
          <Countdown
            prayer={data?.next?.prayer ?? null}
            remainingSeconds={remainingSeconds(data, now)}
            intervalSeconds={intervalSeconds(data, now)}
            loading={!data && !error}
          />
        </div>
        <div className="lp-prayer-schedule">
          <div
            className="lp-prayer-row"
            aria-label="Daily prayer schedule"
            aria-busy={!data && !error}
          >
            {schedule.map(({ name, icon }) => {
              const event = data?.timings[name] ?? null;
              const next =
                data?.next?.prayer === name &&
                data.next.event.epochMs === event?.epochMs;
              const nextDay =
                data?.next?.prayer === name &&
                !!event &&
                data.next.event.epochMs > event.epochMs;
              const past = !!event && now > 0 && event.epochMs < now;
              const state = next
                ? "next"
                : past
                  ? "past"
                  : event
                    ? "upcoming"
                    : "unavailable";
              return (
                <article
                  key={name}
                  className="lp-prayer-tile"
                  data-state={state}
                >
                  <Icon name={icon} />
                  {next && <span className="lp-next">Next</span>}
                  {nextDay && <span className="lp-next-day">Next day</span>}
                  <h3>{name}</h3>
                  <strong
                    className={!data && !error ? "lp-skeleton-time" : undefined}
                  >
                    {localTime(event)}
                  </strong>
                  <span className="lp-prayer-status">
                    {next && now && data?.next
                      ? "in " + countdown(data.next.event.epochMs - now)
                      : nextDay && data?.next
                        ? "Next: " + localTime(data.next.event)
                        : name === "Sunrise" && event
                          ? "Solar event"
                          : past
                            ? "Time passed"
                            : event
                              ? "Upcoming"
                              : "Unavailable"}
                  </span>
                </article>
              );
            })}
          </div>
          <div className="lp-prayer-foot">
            <p>
              <Icon name="info" />
              <span>
                Prayer times are calculated using your selected location,
                timezone and calculation method. Follow your local masjid’s
                timetable when appropriate.
              </span>
            </p>
            <Stack gap="compact">
              <Link href="/prayer-times#timetable">
                Open Prayer Times planner
                <Icon name="arrow" />
              </Link>
              {monthly && (
                <Link href={viewer(monthly)}>View monthly timetable JSON</Link>
              )}
            </Stack>
          </div>
        </div>
      </div>
    </section>
  );
}
