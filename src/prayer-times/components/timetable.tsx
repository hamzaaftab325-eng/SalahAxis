"use client";

import { useState, useEffect } from "react";
import { Button, Select, Field, TextInput } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { locationLabel } from "@/product/location-picker";
import { DateInput } from "@/design/site-primitives";
import { calendarNotice } from "@/domain/calendar";
import { iso, hijriLabel, months, type Location } from "@/product/prayer-data";
import {
  csvCell,
  dayShift,
  formatTime,
  periodPath,
  periodRows,
  periods,
  schedule,
  validDate,
  type Period,
  type Row,
  type Settings,
  type Snapshot,
} from "@/prayer-times/data";
import { MobileTimetable } from "@/prayer-times/mobile-timetable";

export function Timetable({
  data,
  location,
  settings,
  query,
  requestKey,
  calculationError,
  retryCalculation,
  hijriMonthly,
}: {
  data: Snapshot | null;
  location: Location;
  settings: Settings;
  query: string;
  requestKey: string;
  calculationError: string;
  retryCalculation: () => void;
  hijriMonthly: boolean;
}) {
  const [period, setPeriod] = useState<Period>(
    hijriMonthly ? "Monthly" : "Weekly",
  );
  const [hijri, setHijri] = useState(hijriMonthly);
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
  const referenceDate =
    hijriPeriod && data
      ? iso(data.date)
      : period === "Tomorrow" && validDate(start)
        ? dayShift(start, 1)
        : start;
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
      className="sa-page-section pt-timetable"
      id="timetable"
      aria-labelledby="pt-timetable-title"
    >
      <div className="pt-heading">
        <div>
          <p className="lp-eyebrow">Your days in Salah</p>
          <h2 id="pt-timetable-title">Prayer timetable</h2>
          <p>
            Plan today, tomorrow, a week, a month or a year with your
            personalized Islamic prayer timetable.
          </p>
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
      <div className="sa-site-card pt-card pt-table-card">
        <div className="pt-table-toolbar">
          <div
            className="pt-segments pt-period-segments"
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
          <div
            className="pt-segments pt-calendar-segments"
            role="group"
            aria-label="Calendar type"
          >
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
                <DateInput
                  id="pt-date"
                  min="1801-01-01"
                  max="2099-12-31"
                  value={referenceDate}
                  disabled={period === "Today" || period === "Tomorrow"}
                  onChange={(e) => setSelected(e.target.value)}
                />
              </Field>
              {period === "Custom range" && (
                <Field label="End date" id="pt-end">
                  <DateInput
                    id="pt-end"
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
        ) : rows.length === 0 ? (
          <div role="status">
            <p>No calculated days returned. Try another date range or retry.</p>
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
        {data && key && rows.length > 0 && (
          <MobileTimetable
            key={key + ":" + referenceDate}
            rows={rows}
            referenceDate={referenceDate}
            todayDate={iso(data.date)}
            hijri={hijri}
            clock={settings.clock}
          />
        )}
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
