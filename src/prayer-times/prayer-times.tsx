"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Button,
  ButtonLink,
  Field,
  Select,
  TextInput,
} from "@/design/components";
import { calendarNotice } from "@/domain/calendar";
import { tuneOrder } from "@/domain/prayer-contract";
import { Icon, type IconName } from "@/landing/icons";
import { LocationPicker, locationLabel } from "@/landing/location-picker";
import {
  countdown,
  dateInZone,
  hijriLabel,
  iso,
  months,
  record,
  type Location,
} from "@/landing/data";
import {
  csvCell,
  dayShift,
  decodeSettings,
  defaults,
  formatTime,
  initialLocation,
  parameters,
  periodPath,
  periodRows,
  periods,
  schedule,
  today,
  validDate,
  validSettings,
  type Period,
  type Row,
  type Settings,
  type Snapshot,
} from "./data";

const labels = [
  {
    name: "Fajr",
    arabic: "الفجر",
    icon: "dawn",
    detail: "True dawn. Begin the day in remembrance.",
  },
  {
    name: "Sunrise",
    arabic: "الشروق",
    icon: "sunrise",
    detail: "The end of the ordinary Fajr period; not an obligatory prayer.",
  },
  {
    name: "Dhuhr",
    arabic: "الظهر",
    icon: "sun",
    detail: "After the sun passes its highest point.",
  },
  {
    name: "Asr",
    arabic: "العصر",
    icon: "afternoon",
    detail: "The afternoon prayer, using the selected shadow convention.",
  },
  {
    name: "Maghrib",
    arabic: "المغرب",
    icon: "sunset",
    detail:
      "The evening prayer, following sunset under the selected convention.",
  },
  {
    name: "Isha",
    arabic: "العشاء",
    icon: "moon",
    detail: "The night prayer, according to the selected twilight convention.",
  },
] as const;
const extras = [
  {
    name: "Imsak",
    title: "Imsak",
    icon: "dawn",
    text: "Optional precaution before Fajr, not the prescribed beginning of the fast.",
  },
  {
    name: "Sunrise",
    title: "Sunrise",
    icon: "sunrise",
    text: "The calculated local sunrise.",
  },
  {
    name: "Sunset",
    title: "Sunset",
    icon: "sunset",
    text: "The calculated local sunset.",
  },
  {
    name: "Midnight",
    title: "Islamic midnight",
    icon: "moon",
    text: "The midpoint of the night under your selected convention.",
  },
  {
    name: "Firstthird",
    title: "First third",
    icon: "clock",
    text: "Calculated end of the first third of the night.",
  },
  {
    name: "Lastthird",
    title: "Last third",
    icon: "clock",
    text: "Calculated beginning of the last third of the night.",
  },
] as const;
const questions = [
  [
    "How does SalahAxis calculate prayer times?",
    "Our native calculation engine uses geographic coordinates, local civil time and selected prayer conventions. The results are calculated guidance, not religious certification.",
  ],
  [
    "Why do prayer times differ between websites and mosques?",
    "Twilight angles, geographical coordinates, shadow-length conventions, timezone rules, rounding and local practice may differ. Follow the timetable appropriate to your local masjid.",
  ],
  [
    "What is the difference between standard and Hanafi Asr calculations?",
    "The shadow-length thresholds differ. The Hanafi convention generally produces a later Asr time than the standard convention.",
  ],
  [
    "Is sunrise one of the five obligatory prayers?",
    "No. It is displayed as an astronomical reference and marks the ordinary end of the Fajr period.",
  ],
  [
    "Can I download my monthly timetable?",
    "Choose the dates and settings in the planner, then download the calculated schedule as CSV or print it. You can choose Save as PDF in your browser's print dialog.",
  ],
  ["Are Hijri dates confirmed?", calendarNotice.body],
] as const;

function subscribeTheme(callback: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function systemDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}
const viewer = (path: string) =>
  "/api-viewer?request=" + encodeURIComponent(path);
const methodDefaults = [
  { id: "3", name: "Muslim World League" },
  { id: "1", name: "Karachi" },
  { id: "2", name: "ISNA" },
  { id: "5", name: "Egyptian" },
];

function useSnapshot(location: Location, settings: Settings) {
  const query = parameters(location, settings);
  const [now, setNow] = useState(0);
  const [revision, setRevision] = useState(0);
  const key = JSON.stringify([location, query, revision]);
  const [result, setResult] = useState<{
    key: string;
    data: Snapshot | null;
    error: string;
  } | null>(null);
  const data = result?.key === key ? result.data : null;
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void today(location, query, controller.signal).then(
      (value) => {
        if (!controller.signal.aborted) {
          setNow(Date.now());
          setResult({ key, data: value, error: "" });
        }
      },
      () => {
        if (!controller.signal.aborted)
          setResult({
            key,
            data: null,
            error: "Calculation unavailable. Check the location and settings.",
          });
      },
    );
    return () => controller.abort();
  }, [key, location, query]);
  useEffect(() => {
    if (!data) return;
    const id = window.setInterval(() => {
      const time = Date.now();
      if (
        iso(dateInZone(time, data.zone)) !== iso(data.date) ||
        (data.next && data.next.event.epochMs <= time)
      ) {
        window.clearInterval(id);
        setRevision((v) => v + 1);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [data]);
  return {
    data,
    now,
    query,
    requestKey: key,
    error: result?.key === key ? result.error : "",
    refresh: () => setRevision((v) => v + 1),
  };
}

function Timetable({
  data,
  location,
  settings,
  query,
  requestKey,
  calculationError,
  retryCalculation,
}: {
  data: Snapshot | null;
  location: Location;
  settings: Settings;
  query: string;
  requestKey: string;
  calculationError: string;
  retryCalculation: () => void;
}) {
  const [period, setPeriod] = useState<Period>("Weekly");
  const [hijri, setHijri] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [until, setUntil] = useState<string | null>(null);
  const [hy, setHy] = useState<string | null>(null);
  const [hm, setHm] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const start = selected ?? (data ? iso(data.date) : "");
  const end = until ?? (validDate(start) ? dayShift(start, 6) : "");
  const hdate = data?.row?.hijri;
  const hyear = hy ?? (hdate ? String(hdate.year) : "");
  const hmonth = hm ?? (hdate ? String(hdate.month) : "1");
  const path = data
    ? periodPath(location, query, start, end, period, hijri, hyear, hmonth)
    : null;
  const key = path ? JSON.stringify([requestKey, path, revision]) : null;
  const [result, setResult] = useState<{
    key: string;
    rows: Row[];
    error: string;
  } | null>(null);
  const current = result?.key === key ? result : null;
  const rows = current?.rows ?? [];
  const hijriPeriod = hijri && (period === "Monthly" || period === "Yearly");
  useEffect(() => {
    if (!path || !key) return;
    const controller = new AbortController();
    void periodRows(path, controller.signal).then(
      (value) => {
        if (!controller.signal.aborted)
          setResult({ key, rows: value, error: "" });
      },
      () => {
        if (!controller.signal.aborted)
          setResult({
            key,
            rows: [],
            error:
              "The selected schedule is unavailable. Try another date range or calculation convention.",
          });
      },
    );
    return () => controller.abort();
  }, [path, key]);
  function download() {
    if (!rows.length || !data) return;
    const lines = [
      [
        "SalahAxis calculated prayer timetable",
        locationLabel(location),
        data.zone,
      ],
      [
        "Calculation method",
        settings.method,
        "Asr convention",
        settings.school,
        "Calendar",
        settings.calendar,
      ],
      ["Settings", JSON.stringify(settings)],
      [
        "Calculated guidance; follow your local masjid. Hijri dates are not confirmed.",
      ],
      ["Gregorian date", "Calculated Hijri date", ...schedule, "Status"],
      ...rows.map((row) => [
        iso(row.date),
        hijriLabel(row.hijri),
        ...schedule.map((name) =>
          formatTime(row.timings[name], settings.clock),
        ),
        row.reason || "Calculated",
      ]),
    ]
      .map((line) => line.map(csvCell).join(","))
      .join("\r\n");
    const href = URL.createObjectURL(
      new Blob(["\uFEFF" + lines], { type: "text/csv;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = "salahaxis-prayer-times-" + iso(rows[0]!.date) + ".csv";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(href), 1000);
  }
  return (
    <section
      className="pt-section pt-timetable"
      id="timetable"
      aria-labelledby="pt-timetable-title"
    >
      <div className="pt-heading">
        <div>
          <p className="lp-eyebrow">Your days in Salah</p>
          <h2 id="pt-timetable-title">Prayer timetable</h2>
          <p>Plan today, the coming week, a month or a full year.</p>
        </div>
        <div className="pt-actions">
          <Button disabled={!rows.length} onClick={download}>
            Download CSV <Icon name="arrow" />
          </Button>
          <Button disabled={!rows.length} onClick={() => window.print()}>
            Print / Save as PDF
          </Button>
        </div>
      </div>
      <div className="pt-card pt-table-card">
        <div className="pt-table-toolbar">
          <div
            className="pt-segments"
            role="group"
            aria-label="Schedule period"
          >
            {periods.map((p) => (
              <Button
                key={p}
                aria-pressed={period === p}
                onClick={() => {
                  setPeriod(p);
                  if (p === "Today" || p === "Tomorrow") setSelected(null);
                }}
              >
                {p}
              </Button>
            ))}
          </div>
          <div className="pt-segments" role="group" aria-label="Calendar type">
            <Button aria-pressed={!hijri} onClick={() => setHijri(false)}>
              Gregorian
            </Button>
            <Button aria-pressed={hijri} onClick={() => setHijri(true)}>
              Hijri
            </Button>
          </div>
        </div>
        <div className="pt-table-controls">
          {hijriPeriod ? (
            <>
              <Field label="Hijri year" id="pt-hyear">
                <TextInput
                  id="pt-hyear"
                  inputMode="numeric"
                  value={hyear}
                  onChange={(e) => setHy(e.target.value)}
                />
              </Field>
              {period === "Monthly" && (
                <Field label="Hijri month" id="pt-hmonth">
                  <Select
                    id="pt-hmonth"
                    value={hmonth}
                    onChange={(e) => setHm(e.target.value)}
                  >
                    {months.map((name, i) => (
                      <option key={name} value={i + 1}>
                        {name}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
            </>
          ) : (
            <>
              <Field
                label={
                  period === "Custom range"
                    ? "Start date"
                    : "Gregorian reference date"
                }
                id="pt-date"
              >
                <TextInput
                  id="pt-date"
                  type="date"
                  min="1801-01-01"
                  max="2099-12-31"
                  value={start}
                  disabled={period === "Today" || period === "Tomorrow"}
                  onChange={(e) => setSelected(e.target.value)}
                />
              </Field>
              {period === "Custom range" && (
                <Field label="End date" id="pt-end">
                  <TextInput
                    id="pt-end"
                    type="date"
                    min={start || "1801-01-01"}
                    max="2099-12-31"
                    value={end}
                    onChange={(e) => setUntil(e.target.value)}
                  />
                </Field>
              )}
              {period !== "Today" && period !== "Tomorrow" && (
                <Button
                  onClick={() => {
                    setSelected(null);
                    setUntil(null);
                  }}
                >
                  Return to today
                </Button>
              )}
            </>
          )}
          <span>
            {locationLabel(location)} {data ? "· " + data.zone : ""}
          </span>
        </div>
        <p className="pt-print-summary">
          {locationLabel(location)} · {data?.zone ?? "Timezone unavailable"} ·
          Method {settings.method} · Asr{" "}
          {settings.school === "1" ? "Hanafi" : "Standard"} ·{" "}
          {settings.calendar} · Calculated dates
        </p>
        {!data ? (
          calculationError ? (
            <div role="status">
              <p>{calculationError} Retry to calculate the timetable.</p>
              <Button onClick={retryCalculation}>
                Retry local calculation
              </Button>
            </div>
          ) : (
            <p role="status">Resolving location and local date…</p>
          )
        ) : hijriPeriod && !hdate && hy === null ? (
          <p role="status">
            Local Hijri date unavailable. Enter a Hijri year to calculate a
            timetable.
          </p>
        ) : !path ? (
          <p role="status">
            Choose a valid date range within the supported calendar coverage (up
            to 366 days).
          </p>
        ) : !current ? (
          <p role="status">Calculating timetable…</p>
        ) : current.error ? (
          <div role="status">
            <p>{current.error}</p>
            <Button onClick={() => setRevision((v) => v + 1)}>
              Retry timetable
            </Button>
          </div>
        ) : (
          <p role="status">
            {rows.length} calculated schedule{" "}
            {rows.length === 1 ? "day" : "days"} · local times
          </p>
        )}
        <div
          className="pt-table-scroll"
          role="region"
          aria-label="Scrollable prayer timetable"
          aria-busy={(!data && !calculationError) || (!!path && !current)}
          tabIndex={0}
        >
          <table>
            <caption className="lp-visually-hidden">
              Prayer timetable for {locationLabel(location)}. Calculated times,
              not authority-confirmed.
            </caption>
            <thead>
              <tr>
                <th scope="col">
                  {hijri ? "Calculated Hijri date" : "Gregorian date"}
                </th>
                <th scope="col">
                  {hijri ? "Gregorian date" : "Calculated Hijri date"}
                </th>
                {schedule.map((name) => (
                  <th key={name} scope="col">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={iso(row.date)}
                  data-today={data && iso(row.date) === iso(data.date)}
                >
                  <th scope="row">
                    {hijri ? hijriLabel(row.hijri) : iso(row.date)}
                  </th>
                  <td>{hijri ? iso(row.date) : hijriLabel(row.hijri)}</td>
                  {schedule.map((name) => (
                    <td key={name}>
                      {formatTime(row.timings[name], settings.clock)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.some((row) => row.reason) && (
          <p>
            Some selected dates have unavailable prayer events. A dash
            represents an unavailable value, not midnight.
          </p>
        )}
        <small>{calendarNotice.body}</small>
      </div>
    </section>
  );
}

function Preferences({
  settings,
  onApply,
}: {
  settings: Settings;
  onApply: (value: Settings) => void;
}) {
  const [draft, setDraft] = useState(settings);
  const [methods, setMethods] = useState(methodDefaults);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/v1/methods", { signal: controller.signal })
      .then((r) => r.json())
      .then((value: unknown) => {
        const raw = record(value).data;
        if (!controller.signal.aborted && Array.isArray(raw)) {
          const options = raw
            .map(record)
            .filter(
              (v) => typeof v.id === "number" && typeof v.name === "string",
            )
            .map((v) => ({
              id: String(v.id),
              name:
                String(v.name) +
                (v.experimental === true ? " (experimental)" : ""),
            }));
          if (options.length) setMethods(options);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  function change(key: Exclude<keyof Settings, "tune">, value: string) {
    setDraft((s) => ({ ...s, [key]: value }));
    setMessage("");
  }
  function field(
    key: Exclude<keyof Settings, "tune">,
    label: string,
    options: readonly (readonly [string, string])[],
  ) {
    return (
      <Field label={label} id={"pt-" + key}>
        <Select
          id={"pt-" + key}
          value={draft[key]}
          onChange={(e) => change(key, e.target.value)}
        >
          {options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </Select>
      </Field>
    );
  }
  function input(
    key: Exclude<keyof Settings, "tune">,
    label: string,
    min: number,
    max: number,
    step = 1,
  ) {
    return (
      <Field label={label} id={"pt-" + key}>
        <TextInput
          id={"pt-" + key}
          type="number"
          min={min}
          max={max}
          step={step}
          value={draft[key]}
          onChange={(e) => change(key, e.target.value)}
        />
      </Field>
    );
  }
  function apply() {
    if (!validSettings(draft)) {
      setMessage("Check the calculation settings and numeric limits.");
      return;
    }
    onApply(draft);
    setMessage("Settings applied to your daily schedule and timetable.");
  }
  return (
    <section
      className="pt-section"
      id="preferences"
      aria-labelledby="pt-preferences-title"
    >
      <div className="pt-heading">
        <div>
          <p className="lp-eyebrow">Your practice, your preferences</p>
          <h2 id="pt-preferences-title">Personalize your prayer times</h2>
          <p>
            Choose established calculation conventions appropriate to your local
            practice.
          </p>
        </div>
        <a href="#today">Change location ↑</a>
      </div>
      <div className="pt-card pt-preferences">
        <div className="pt-fields">
          <Field label="Calculation method" id="pt-method">
            <Select
              id="pt-method"
              value={draft.method}
              onChange={(e) => change("method", e.target.value)}
            >
              {methods.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
          </Field>
          {field("school", "Asr calculation", [
            ["0", "Standard"],
            ["1", "Hanafi"],
          ])}
          {field("clock", "Time format", [
            ["12", "12-hour (AM/PM)"],
            ["24", "24-hour"],
          ])}
          {field("calendar", "Hijri calendar", [
            ["UAQ", "Umm al-Qura (calculated)"],
            ["MATHEMATICAL", "Mathematical Hijri"],
          ])}
        </div>
        {draft.method === "4" && (
          <div className="pt-fields">
            {field("ramadan", "Calculated Ramadan evening policy", [
              ["civil-day", "Civil day label"],
              ["sunset-next-day", "Following day label"],
            ])}
            <p>
              Choose the explicit calendar convention. This is not a confirmed
              Ramadan date.
            </p>
          </div>
        )}
        {draft.method === "99" && (
          <div className="pt-fields">
            {input("fajr", "Fajr angle (degrees)", 0.001, 30, 0.001)}
            {field("ishaKind", "Isha rule", [
              ["Angle", "Angle"],
              ["Minutes", "Minutes after sunset"],
            ])}
            {input(
              "isha",
              "Isha value",
              draft.ishaKind === "Angle" ? 0.001 : 0,
              draft.ishaKind === "Angle" ? 30 : 240,
              0.001,
            )}
            {field("maghribKind", "Maghrib rule", [
              ["Angle", "Angle"],
              ["Minutes", "Minutes after sunset"],
            ])}
            {input(
              "maghrib",
              "Maghrib value",
              draft.maghribKind === "Angle" ? 0.001 : 0,
              draft.maghribKind === "Angle" ? 30 : 240,
              0.001,
            )}
          </div>
        )}
        <details className="pt-advanced">
          <summary>
            Advanced calculation settings <Icon name="settings" />
          </summary>
          <div className="pt-fields">
            {field("high", "High-latitude method", [
              ["1", "Middle of the night"],
              ["2", "One-seventh of the night"],
              ["3", "Angle-based"],
            ])}
            {field("midnight", "Midnight convention", [
              ["default", "Method default"],
              ["0", "Sunset to sunrise"],
              ["1", "Sunset to Fajr"],
            ])}
            {field("rounding", "Rounding", [
              ["nearest", "Nearest minute"],
              ["up", "Round up"],
              ["none", "None"],
            ])}
            {field("shafaq", "Twilight (seasonal method)", [
              ["general", "General"],
              ["ahmer", "Ahmer"],
              ["abyad", "Abyad"],
            ])}
            {input("imsak", "Imsak minutes before Fajr", 0, 120)}
            {input("adjustment", "Calculated Hijri adjustment (days)", -2, 2)}
          </div>
          <h3>Minute adjustments</h3>
          <p>
            Optional offsets, between −120 and +120 minutes. Consult your local
            masjid before adjusting a timetable.
          </p>
          <div className="pt-fields">
            {tuneOrder.map((name, i) => (
              <Field key={name} label={name + " offset"} id={"pt-tune-" + i}>
                <TextInput
                  id={"pt-tune-" + i}
                  type="number"
                  min="-120"
                  max="120"
                  value={draft.tune[i] ?? "0"}
                  onChange={(e) => {
                    const value = e.target.value;
                    setDraft((s) => ({
                      ...s,
                      tune: s.tune.map((old, j) => (j === i ? value : old)),
                    }));
                  }}
                />
              </Field>
            ))}
          </div>
        </details>
        <div className="pt-actions">
          <Button variant="primary" onClick={apply}>
            Apply settings <Icon name="check" />
          </Button>
          <Button
            onClick={() => {
              setDraft(defaults);
              onApply(defaults);
              setMessage("Default settings restored.");
            }}
          >
            Reset to defaults
          </Button>
          <Button
            onClick={() => {
              try {
                if (!validSettings(draft)) throw Error();
                localStorage.setItem(
                  "salahaxis-prayer-preferences-v1",
                  JSON.stringify(draft),
                );
                setMessage(
                  "Preferences saved on this device; location was not stored.",
                );
              } catch {
                setMessage("Preferences could not be saved.");
              }
            }}
          >
            Save preferences
          </Button>
          <Button
            onClick={() => {
              try {
                const raw = localStorage.getItem(
                  "salahaxis-prayer-preferences-v1",
                );
                const value = raw ? decodeSettings(JSON.parse(raw)) : null;
                if (!value) throw Error();
                setDraft(value);
                onApply(value);
                setMessage("Saved preferences applied.");
              } catch {
                setMessage("No valid saved preferences found.");
              }
            }}
          >
            Load saved preferences
          </Button>
        </div>
        <p role="status">{message}</p>
        <small>
          Only explicitly saved calculation preferences are stored on this
          device. Your precise location is not persisted by this page.
        </small>
      </div>
    </section>
  );
}

function Header({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  return (
    <header className="pt-nav">
      <div className="pt-wrap pt-nav-inner">
        <Link href="/" className="pt-brand">
          <Image
            src="/brand/mark-dark.svg"
            width={38}
            height={38}
            alt=""
            unoptimized
          />
          SalahAxis
        </Link>
        <Button
          ref={menuButton}
          className="pt-mobile-menu"
          variant="ghost"
          aria-expanded={open}
          aria-controls="pt-navigation"
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name="menu" /> Menu
        </Button>
        <nav
          id="pt-navigation"
          data-open={open}
          aria-label="Main navigation"
          onKeyDown={(e) => {
            if (open && e.key === "Escape") {
              e.preventDefault();
              setOpen(false);
              menuButton.current?.focus();
            }
          }}
        >
          <Link href="/">Home</Link>
          <Link href="/prayer-times" aria-current="page">
            Prayer Times
          </Link>
          <Link href="/#qibla">Qibla Finder</Link>
          <Link href="/api-viewer">Developers</Link>
          <Link href="/#about">About</Link>
        </nav>
        <Button
          variant="ghost"
          className="pt-theme"
          aria-label={dark ? "Light mode" : "Dark mode"}
          aria-pressed={dark}
          onClick={toggle}
        >
          <Icon name={dark ? "sun" : "moon"} />
        </Button>
      </div>
    </header>
  );
}
function Heading({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <div className="pt-heading">
      <div>
        <p className="lp-eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
    </div>
  );
}

export function PrayerTimes({ year }: { year: number }) {
  const system = useSyncExternalStore(subscribeTheme, systemDark, () => false);
  const [theme, setTheme] = useState<boolean | null>(null);
  const dark = theme ?? system;
  const [location, setLocation] = useState<Location>(initialLocation);
  const [settings, setSettings] = useState<Settings>(defaults);
  const { data, now, query, requestKey, error, refresh } = useSnapshot(
    location,
    settings,
  );
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  function changeLocation(value: Location) {
    refresh();
    setLocation(value);
  }
  function changeSettings(value: Settings) {
    if (parameters(location, value) !== query) refresh();
    setSettings(value);
  }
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
  function locate() {
    if (!navigator.geolocation) {
      setLocationError("Device location is unavailable. Choose a city.");
      return;
    }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        changeLocation({
          kind: "coordinates",
          latitude: Number(p.coords.latitude.toFixed(6)),
          longitude: Number(p.coords.longitude.toFixed(6)),
        });
        setLocating(false);
      },
      () => {
        setLocating(false);
        setLocationError(
          "Location permission or position unavailable. Choose a city instead.",
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }
  const tools: { name: string; icon: IconName; href: string; text: string }[] =
    [
      {
        name: "Qibla Finder",
        icon: "compass",
        href: data
          ? viewer(
              "/v1/qibla/" +
                data.coordinates.latitude +
                "/" +
                data.coordinates.longitude,
            )
          : "/#qibla",
        text: "Find the calculated direction of the Kaaba.",
      },
      {
        name: "Hijri prayer timetable",
        icon: "calendar",
        href: "#timetable",
        text: "Choose Hijri and Monthly to explore calculated dates.",
      },
      {
        name: "Hijri conversion (API preview)",
        icon: "convert",
        href: data
          ? viewer(
              "/v1/gToH/" +
                iso(data.date) +
                "?calendarMethod=" +
                settings.calendar +
                "&adjustment=" +
                settings.adjustment,
            )
          : "",
        text: "Inspect the calculated conversion of your local date in the API viewer.",
      },
      {
        name: "Solar Journey",
        icon: "sun",
        href: "#journey",
        text: "Explore the rhythm of the sun and your day.",
      },
    ];
  return (
    <div
      className="sa-shell lp-shell pt-shell"
      data-theme={dark ? "dark" : "light"}
      data-motion="on"
    >
      <a className="lp-skip" href="#pt-title">
        Skip to content
      </a>
      <Header dark={dark} toggle={() => setTheme(!dark)} />
      <main>
        <section className="pt-hero" aria-labelledby="pt-title">
          <Image
            className="pt-hero-art"
            src="/prayer-times/courtyard.webp"
            fill
            priority
            sizes="100vw"
            alt=""
          />
          <div className="pt-wrap pt-hero-copy">
            <p className="lp-eyebrow">Islamic prayer times</p>
            <h1 id="pt-title">
              Keep your <em>Salah</em> on time.
            </h1>
            <div className="pt-actions">
              <ButtonLink href="#today" className="lp-gold">
                See today’s prayer times <Icon name="arrow" />
              </ButtonLink>
            </div>
          </div>
        </section>
        <div className="pt-wrap pt-main">
          <section
            className="pt-section pt-today"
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
                <div className="pt-countdown-body">
                  <p className="pt-next-name">
                    {upcoming?.prayer ??
                      (data || error ? "Unavailable" : "Loading…")}
                  </p>
                  <time>
                    {upcoming
                      ? countdown(upcoming.event.epochMs - now)
                      : "—:—:—"}
                  </time>
                  <p className="pt-digits">Hours · Minutes · Seconds</p>
                </div>
                <div className="pt-countdown-bottom">
                  <span>
                    {upcoming
                      ? formatTime(upcoming.event, settings.clock)
                      : "—"}
                    {upcoming && data && iso(upcoming.date) !== iso(data.date)
                      ? " · Next day"
                      : ""}
                  </span>
                  <span>{data?.zone ?? "Timezone unavailable"}</span>
                </div>
                <div className="pt-countdown-decoration" aria-hidden="true" />
              </article>
              <article
                className="pt-card pt-schedule"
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
              <div role="status">
                <p>{error}</p>
                <Button onClick={refresh}>Retry calculation</Button>
              </div>
            ) : !data ? (
              <p role="status">Calculating local prayer times…</p>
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
          <Preferences settings={settings} onApply={changeSettings} />
          <section
            className="pt-section"
            id="journey"
            aria-labelledby="pt-journey-title"
          >
            <div className="pt-heading">
              <div>
                <p className="lp-eyebrow">The daily journey of Salah</p>
                <h2 id="pt-journey-title">
                  From first light to the stillness of night.
                </h2>
                <p>
                  Each prayer has its appointed place in the rhythm of your day.
                </p>
              </div>
            </div>
            <div className="pt-journey">
              <div className="pt-horizon" aria-hidden="true">
                <svg viewBox="0 0 1000 160" preserveAspectRatio="none">
                  <path
                    d="M0 140 Q250 150 500 25 Q750 150 1000 140"
                    fill="none"
                    stroke="#f5ca81"
                    strokeWidth="2"
                    strokeDasharray="5 7"
                  />
                  <path
                    d="M0 128 L95 90 160 119 270 70 365 115 470 84 600 125 735 78 835 119 940 90 1000 121 V160 H0Z"
                    fill="#203d4c"
                    opacity=".65"
                  />
                  <path
                    d="M0 148 L150 125 240 145 380 110 510 151 680 115 800 145 910 122 1000 144 V160 H0Z"
                    fill="#102f3a"
                  />
                </svg>
              </div>
              <div className="pt-journey-events">
                {labels.map((p) => (
                  <div key={p.name}>
                    <Icon name={p.icon} />
                    <strong>{p.name}</strong>
                    <span>
                      {formatTime(
                        data?.row?.timings[p.name] ?? null,
                        settings.clock,
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <p className="pt-note">
              Illustrative day-to-night graphic; the displayed times are native
              calculated events, not plotted solar elevation. Dhuhr is not a
              solar-noon measurement.
            </p>
          </section>
          <Timetable
            data={data}
            location={location}
            settings={settings}
            query={query}
            requestKey={requestKey}
            calculationError={error}
            retryCalculation={refresh}
          />
          <section className="pt-section pt-education" id="understanding">
            <Heading
              eyebrow="A lifetime of devotion"
              title="The five daily prayers"
              text="Salah is one of the five pillars of Islam. Make time for the remembrance of Allah throughout the day."
            />
            <blockquote className="pt-reflection">
              <p lang="ar" dir="rtl">
                إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا
                مَوْقُوتًا
              </p>
              <p>Prayer is prescribed for believers at appointed times.</p>
              <cite>Surah An-Nisa · 4:103 · excerpt, paraphrased meaning</cite>
            </blockquote>
            <div className="pt-education-grid">
              <div className="pt-education-art">
                <Image
                  src="/prayer-times/courtyard.webp"
                  fill
                  sizes="(max-width: 760px) 90vw, 45vw"
                  alt="Illustrated mosque courtyard in the evening"
                />
                <div>
                  <p className="lp-eyebrow">Faith · Time · Devotion</p>
                  <h3>A day oriented around prayer.</h3>
                </div>
              </div>
              <div className="pt-card pt-education-list">
                {labels
                  .filter((p) => p.name !== "Sunrise")
                  .map((p) => (
                    <div key={p.name}>
                      <Icon name={p.icon} />
                      <div>
                        <h3>
                          {p.name} <small lang="ar">{p.arabic}</small>
                        </h3>
                        <p>{p.detail}</p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </section>
          <section className="pt-section" id="additional">
            <Heading
              eyebrow="Understanding Islamic time"
              title="Beyond the five daily prayers"
              text="Explore additional calculated events and the divisions of the night."
            />
            <div className="pt-extra-grid">
              {extras.map((p) => (
                <article className="pt-card" key={p.name}>
                  <Icon name={p.icon} />
                  <div>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                  </div>
                  <strong>
                    {formatTime(
                      data?.row?.timings[p.name] ?? null,
                      settings.clock,
                    )}
                  </strong>
                </article>
              ))}
            </div>
          </section>
          <section className="pt-section pt-methodology" id="methodology">
            <Heading
              eyebrow="Independent by design"
              title="Rooted in faith. Built with precision."
              text="Our independent calculation infrastructure combines documented astronomy with configurable Islamic prayer conventions."
            />
            <div className="pt-method-grid">
              {[
                {
                  icon: "layers",
                  title: "Native calculations",
                  text: "Original TypeScript engines, without an external prayer times API.",
                },
                {
                  icon: "compass",
                  title: "Astronomical foundations",
                  text: "Geographic coordinates, solar position, twilight and shadow lengths.",
                },
                {
                  icon: "settings",
                  title: "Transparent settings",
                  text: "Select your convention and inspect the schedule that results.",
                },
                {
                  icon: "shield",
                  title: "Respect for tradition",
                  text: "Established differences in practice are respected; follow trusted local guidance.",
                },
              ].map((p) => (
                <article key={p.title}>
                  <Icon name={p.icon as IconName} />
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </article>
              ))}
            </div>
            <div className="pt-actions">
              <ButtonLink href="/status">Service status</ButtonLink>
              <ButtonLink
                href={
                  data
                    ? viewer(
                        "/v1/timings/" +
                          iso(data.date) +
                          "?" +
                          parameters(
                            { kind: "coordinates", ...data.coordinates },
                            settings,
                          ),
                      )
                    : "/api-viewer"
                }
              >
                Inspect native API <Icon name="arrow" />
              </ButtonLink>
              <ButtonLink href="/data-notices">
                Data and source notices
              </ButtonLink>
            </div>
          </section>
          <section className="pt-section" id="tools">
            <Heading
              eyebrow="Connected Islamic tools"
              title="Continue your journey"
              text="Explore more of SalahAxis’s Islamic calculation services."
            />
            <div className="pt-tools-grid">
              {tools
                .filter((t) => t.href)
                .map((t) => (
                  <Link className="pt-card pt-tool" key={t.name} href={t.href}>
                    <Icon name={t.icon} />
                    <div>
                      <h3>{t.name}</h3>
                      <p>{t.text}</p>
                    </div>
                    <Icon name="arrow" />
                  </Link>
                ))}
            </div>
          </section>
          <section className="pt-section pt-faq" id="faq">
            <Heading
              eyebrow="Your questions, answered"
              title="Frequently asked questions"
              text="Understand your schedule, calculation preferences and local practice."
            />
            <div className="pt-card">
              {questions.map(([q, a], i) => (
                <details name="pt-faq" key={q} open={i === 0}>
                  <summary>
                    {q}
                    <Icon name="chevron" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
        <section className="pt-closing">
          <div className="pt-wrap">
            <p lang="ar" dir="rtl">
              وَأَقِمِ الصَّلَاةَ لِذِكْرِي
            </p>
            <h2>Make time for what matters.</h2>
            <p>Establish prayer to remember Me.</p>
            <small>Surah Taha · 20:14 · excerpt, paraphrased meaning</small>
            <div className="pt-actions">
              <ButtonLink className="lp-gold" href="#today">
                View today’s prayer times <Icon name="arrow" />
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>
      <footer className="pt-footer">
        <div className="pt-wrap">
          <div className="pt-footer-grid">
            <div>
              <Link href="/" className="pt-brand">
                <Image
                  src="/brand/mark-dark.svg"
                  width={38}
                  height={38}
                  alt=""
                  unoptimized
                />
                SalahAxis
              </Link>
              <p>Faith. Time. Precision.</p>
            </div>
            <div>
              <h3>Salah tools</h3>
              <Link href="/prayer-times">Prayer Times</Link>
              <Link href="/#qibla">Qibla Finder</Link>
              <a href="#timetable">Hijri prayer timetable</a>
            </div>
            <div>
              <h3>Developers</h3>
              <Link href="/api-viewer">API Explorer</Link>
              <Link href="/status">Service status</Link>
            </div>
            <div>
              <h3>About SalahAxis</h3>
              <a href="#methodology">Calculation methodology</a>
              <Link href="/data-notices">Data notices</Link>
              <Link href="/design-system">Design system</Link>
            </div>
          </div>
          <div className="pt-legal">
            <span>© {year} SalahAxis. All rights reserved.</span>
            <span>
              Calculated guidance, not local religious authority confirmation.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
