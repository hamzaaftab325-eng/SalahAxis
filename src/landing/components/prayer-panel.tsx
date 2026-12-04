"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Button, Select } from "@/design/components";
import { Icon, type IconName } from "@/design/product-icons";
import { LocationPicker } from "@/product/location-picker";
import { useDeviceLocation } from "@/product/use-device-location";
import { plannerHref, rememberPlannerDevice } from "@/product/planner-handoff";
import { Stack } from "@/design/layouts";
import { Countdown } from "@/design/product";
import {
  dateInZone,
  iso,
  queryFor,
  hijriLabel,
  type Location,
} from "@/product/prayer-data";
import { type Dashboard } from "@/landing/data";
import { intervalSeconds, remainingSeconds } from "@/landing/dashboard";
import { viewer } from "@/product/api-link";
import { prayerTileState, type TileName } from "../prayer-tile-state";

const schedule: readonly {
  name: TileName;
  icon: IconName;
}[] = [
  { name: "Fajr", icon: "dawn" },
  { name: "Sunrise", icon: "sunrise" },
  { name: "Dhuhr", icon: "sun" },
  { name: "Asr", icon: "afternoon" },
  { name: "Maghrib", icon: "sunset" },
  { name: "Isha", icon: "moon" },
];

const methods = [
  ["3", "Muslim World League"],
  ["1", "Karachi"],
  ["2", "ISNA"],
  ["5", "Egyptian"],
] as const;
const schools = [
  ["0", "Standard (Shafi’i)"],
  ["1", "Hanafi"],
] as const;

export function PrayerPanel({
  data,
  now,
  error,
  refresh,
  loading,
  updating,
  stale,
  defaultCity,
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
  loading: boolean;
  updating: boolean;
  stale: boolean;
  defaultCity: boolean;
  location: Location;
  setLocation: (value: Location) => void;
  method: string;
  setMethod: (value: string) => void;
  school: string;
  setSchool: (value: string) => void;
}) {
  const { locating, locationError, chooseManually, locate } = useDeviceLocation(
    setLocation,
    "Location is not available in this browser.",
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const methodLabel = methods.find(([value]) => value === method)?.[1];
  const schoolLabel = schools.find(([value]) => value === school)?.[1];
  const detected = location.kind === "coordinates" && !location.city;
  const tomorrowFajr =
    data?.next?.prayer === "Fajr" &&
    iso(dateInZone(data.next.event.epochMs, data.zone)) > iso(data.date);
  const status = error
    ? error + (stale ? " Showing the last available local schedule." : "")
    : loading
      ? "Calculating local prayer times…"
      : updating
        ? "Updating local prayer times…"
        : "";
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
    : loading
      ? "—"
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
        </div>
        <div className="lp-dates">
          <span>
            <Icon name="calendar" />
            {dateLabel}
          </span>
          <span>
            <Icon name="moon" />
            {loading ? "—" : hijriLabel(data?.hijri ?? null)}
            {data?.hijri && <small>Calculated</small>}
          </span>
          <small className="lp-prayer-context">
            {defaultCity
              ? "Default city"
              : detected
                ? "Detected location"
                : "Selected city"}
            {data && " · " + data.zone}
          </small>
        </div>
      </div>
      <div className="lp-selectors">
        <LocationPicker location={location} onChoose={chooseManually} />
        <Button className="lp-outline" disabled={locating} onClick={locate}>
          <Icon name="locate" />
          {locating ? "Locating…" : "Detect my location"}
        </Button>
        <div
          className="lp-calculation-settings"
          data-open={settingsOpen}
          onKeyDown={(event) => {
            if (
              event.key === "Escape" &&
              settingsOpen &&
              settingsButton.current?.getClientRects().length
            ) {
              event.preventDefault();
              setSettingsOpen(false);
              settingsButton.current.focus();
            }
          }}
        >
          <Button
            ref={settingsButton}
            className="lp-settings-toggle"
            aria-expanded={settingsOpen}
            aria-controls="lp-calculation-controls"
            onClick={() => setSettingsOpen((open) => !open)}
          >
            <span>
              <strong>Calculation settings</strong>
              <small>
                {methodLabel} · {schoolLabel}
              </small>
            </span>
            <Icon name="chevron" />
          </Button>
          <div className="lp-calculation-controls" id="lp-calculation-controls">
            <label className="lp-select">
              <span className="lp-visually-hidden">Calculation method</span>
              <Select
                value={method}
                onChange={(event) => setMethod(event.target.value)}
              >
                {methods.map(([value, name]) => (
                  <option key={value} value={value}>
                    Method: {name}
                  </option>
                ))}
              </Select>
            </label>
            <label className="lp-select">
              <span className="lp-visually-hidden">Asr convention</span>
              <Select
                value={school}
                onChange={(event) => setSchool(event.target.value)}
              >
                {schools.map(([value, name]) => (
                  <option key={value} value={value}>
                    Asr: {name}
                  </option>
                ))}
              </Select>
            </label>
          </div>
        </div>
      </div>
      <div className="lp-prayer-feedback">
        <p role="status">{[locationError, status].filter(Boolean).join(" ")}</p>
        {error && (
          <Button variant="ghost" onClick={refresh}>
            Retry
          </Button>
        )}
      </div>
      <div className="lp-prayer-body">
        <div className="lp-prayer-instrument">
          <Countdown
            prayer={data?.next?.prayer ?? null}
            remainingSeconds={remainingSeconds(data, now)}
            intervalSeconds={intervalSeconds(data, now)}
            loading={loading || (updating && !data?.next)}
            circleLabel={tomorrowFajr ? "Next · Tomorrow" : "Next prayer"}
            circleCaption="Time remaining"
          />
        </div>
        <div className="lp-prayer-schedule">
          <div
            className="lp-prayer-row"
            aria-label="Daily prayer schedule"
            aria-busy={loading}
          >
            {schedule.map(({ name, icon }) => {
              const { state, status, time } = prayerTileState(
                name,
                data,
                now,
                error,
              );
              return (
                <article
                  key={name}
                  className="lp-prayer-tile"
                  data-state={state}
                >
                  <Icon name={icon} />
                  <h3>{name}</h3>
                  <strong>{time}</strong>
                  <span className="lp-prayer-status">{status}</span>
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
              <Link
                href={plannerHref(location, method, school)}
                onClick={() => rememberPlannerDevice(location)}
              >
                Open Prayer Times planner
                <Icon name="arrow" />
              </Link>
              {monthly &&
                (detected ? (
                  <Button
                    variant="ghost"
                    onClick={() => window.location.assign(viewer(monthly))}
                  >
                    View monthly timetable JSON
                  </Button>
                ) : (
                  <Link href={viewer(monthly)}>
                    View monthly timetable JSON
                  </Link>
                ))}
            </Stack>
          </div>
        </div>
      </div>
    </section>
  );
}
