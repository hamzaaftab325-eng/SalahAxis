"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Field, PreviewCard, PreviewLink, Switch } from "./components";

const cities = ["Islamabad", "Karachi", "Lahore"] as const;
const methods = [
  { id: "1", label: "Karachi" },
  { id: "2", label: "ISNA" },
  { id: "3", label: "Muslim World League" },
  { id: "5", label: "Egyptian" },
];

export function FeaturePreviews() {
  const [city, setCity] = useState<string>("Islamabad");
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("2026-12");
  const [hijri, setHijri] = useState(false);
  const [date, setDate] = useState("2026-12-01");
  const [hDate, setHDate] = useState("1448-09-01");
  const [calendar, setCalendar] = useState("UAQ");
  const [method, setMethod] = useState("1");
  const [seconds, setSeconds] = useState(false);
  const [school, setSchool] = useState("1");
  const [endpoint, setEndpoint] = useState("timings");
  const [pretty, setPretty] = useState(true);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [y, m] = month.split("-").map(Number);
  const validMonth = Boolean(
    y && m && y >= 1801 && y <= 2099 && m >= 1 && m <= 12,
  );
  const dayCount = validMonth ? new Date(Date.UTC(y!, m!, 0)).getUTCDate() : 0;
  const start = validMonth ? new Date(Date.UTC(y!, m! - 1, 1)).getUTCDay() : 0;
  const query = new URLSearchParams({
    city,
    country: "PK",
    method,
    school,
    calendarMethod: calendar,
  });
  const routes: Record<string, string> = {
    timings: "/v1/timingsByCity/2026-12-01?" + query,
    methods: "/v1/methods",
    qibla: "/v1/qibla/33.6844/73.0479",
  };
  const code = {
    example: "Request specimen, not an API result",
    method: "GET",
    path: routes[endpoint],
  };
  return (
    <section
      className="sa-wrap sa-section"
      aria-labelledby="feature-preview-title"
    >
      <div className="sa-section-head">
        <div>
          <p className="sa-kicker">04 / Screen library</p>
          <h2 id="feature-preview-title">Every experience, connected.</h2>
        </div>
        <p>
          Screen prototypes with real controls and links to existing
          calculations. Full feature integration belongs to Phase 09.
        </p>
      </div>
      <div className="sa-lab-grid">
        <PreviewCard id="location-preview" title="Location selection">
          <p className="sa-small">
            Search specimen using three supported offline cities, not a full
            geographic search.
          </p>
          <div className="sa-feedback">Selected location: {city}, Pakistan</div>
          <button
            ref={opener}
            className="sa-button sa-button-primary"
            type="button"
            onClick={() => dialog.current?.showModal()}
          >
            Choose location
          </button>
          <dialog
            ref={dialog}
            className="sa-dialog"
            aria-labelledby="sa-location-title"
            onClose={() => opener.current?.focus()}
          >
            <div className="sa-card-heading">
              <h3 id="sa-location-title">Choose your city</h3>
              <button
                type="button"
                className="sa-button sa-button-subtle"
                onClick={() => dialog.current?.close()}
              >
                Close
              </button>
            </div>
            <Field id="sa-location-search" label="Search cities">
              <input
                id="sa-location-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </Field>
            <div className="sa-candidates">
              {cities
                .filter((c) => c.toLowerCase().includes(search.toLowerCase()))
                .map((c) => (
                  <button
                    key={c}
                    className="sa-button sa-button-subtle"
                    type="button"
                    onClick={() => {
                      setCity(c);
                      dialog.current?.close();
                    }}
                  >
                    {c}, Pakistan
                  </button>
                ))}
              {!cities.some((c) =>
                c.toLowerCase().includes(search.toLowerCase()),
              ) && <p role="status">No matching sample city.</p>}
            </div>
          </dialog>
          <PreviewLink href={"/v1/timingsByCity/2026-12-01?" + query}>
            Open native city calculation
          </PreviewLink>
        </PreviewCard>
        <PreviewCard id="calendar-preview" title="Prayer and Ramadan calendars">
          <Field id="sa-month" label="Gregorian month">
            <input
              id="sa-month"
              type="month"
              min="1801-01"
              max="2099-12"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            />
          </Field>
          <div className="sa-month-grid" aria-label="Gregorian month layout">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <span key={d} className="sa-small">
                {d}
              </span>
            ))}
            {Array.from({ length: start }, (_, i) => (
              <span key={"blank" + i} aria-hidden="true" />
            ))}
            {Array.from({ length: dayCount }, (_, i) => (
              <span className="sa-day" key={i}>
                {i + 1}
              </span>
            ))}
          </div>
          <p className="sa-small">
            Calendar grid specimen, no fabricated prayer times.
          </p>
          {validMonth && (
            <PreviewLink
              href={"/v1/calendarByCity/" + y + "/" + m + "?" + query}
            >
              Open monthly calculation
            </PreviewLink>
          )}
          <PreviewLink href={"/v1/hijriCalendarByCity/1448/9?" + query}>
            Open Ramadan 1448 calculation
          </PreviewLink>
        </PreviewCard>
        <PreviewCard id="converter-preview" title="Hijri date converter">
          <Switch checked={hijri} onChange={setHijri}>
            Hijri to Gregorian
          </Switch>
          {hijri ? (
            <Field id="sa-h-date" label="Hijri date (YYYY-MM-DD)">
              <input
                id="sa-h-date"
                value={hDate}
                onChange={(e) => setHDate(e.target.value)}
              />
            </Field>
          ) : (
            <Field id="sa-g-date" label="Gregorian date">
              <input
                id="sa-g-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </Field>
          )}
          <Field id="sa-calendar-method" label="Calendar method">
            <select
              id="sa-calendar-method"
              value={calendar}
              onChange={(e) => setCalendar(e.target.value)}
            >
              <option value="UAQ">Umm al-Qura</option>
              <option value="MATHEMATICAL">Mathematical</option>
            </select>
          </Field>
          <div className="sa-feedback">
            Calculated result will appear in the integrated converter.
          </div>
          {!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(hijri ? hDate : date) ? (
            <p className="sa-small">Enter a date in YYYY-MM-DD format.</p>
          ) : (
            <PreviewLink
              href={
                "/v1/" +
                (hijri ? "hToG/" : "gToH/") +
                (hijri ? hDate : date) +
                "?calendarMethod=" +
                calendar
              }
            >
              Open conversion JSON
            </PreviewLink>
          )}
        </PreviewCard>
        <PreviewCard id="qibla-preview" title="Qibla direction">
          <div className="sa-content-specimen">
            <Image
              className="sa-compass-preview"
              src="/v1/qibla/33.6844/73.0479/compass/256"
              width={256}
              height={256}
              alt="Calculated true-north Qibla diagram for Islamabad sample coordinates"
              unoptimized
            />
          </div>
          <p className="sa-small">
            Static calculated diagram for 33.6844° N, 73.0479° E. This is not a
            live device compass.
          </p>
          <PreviewLink href="/v1/qibla/33.6844/73.0479">
            Open bearing JSON
          </PreviewLink>
        </PreviewCard>
        <PreviewCard id="preferences-preview" title="Calculation preferences">
          <Field id="sa-method" label="Sample prayer methods">
            <select
              id="sa-method"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
            >
              {methods.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </Field>
          <Field id="sa-preview-school" label="Asr school">
            <select
              id="sa-preview-school"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
            >
              <option value="1">Hanafi</option>
              <option value="0">Standard</option>
            </select>
          </Field>
          <Switch checked={seconds} onChange={setSeconds}>
            Show seconds in time display
          </Switch>
          <div className="sa-feedback">
            Time format specimen: {seconds ? "HH:MM:SS" : "HH:MM"}
          </div>
          <p className="sa-small">
            Local prototype state only. Full settings persistence and method
            selection arrive in Phase 09.
          </p>
        </PreviewCard>
        <PreviewCard id="developer-preview" title="Developer response viewer">
          <Field id="sa-endpoint" label="Example endpoint">
            <select
              id="sa-endpoint"
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
            >
              <option value="timings">Daily timings</option>
              <option value="methods">Methods</option>
              <option value="qibla">Qibla</option>
            </select>
          </Field>
          <Switch checked={pretty} onChange={setPretty}>
            Formatted JSON
          </Switch>
          <pre className="sa-code" aria-label="Example request JSON">
            <code>{JSON.stringify(code, null, pretty ? 2 : 0)}</code>
          </pre>
          <p className="sa-small">
            Readable code styling and request specimen. The native API response
            schema is unchanged.
          </p>
          <PreviewLink href={routes[endpoint] ?? "/v1/methods"}>
            Open raw API response
          </PreviewLink>
        </PreviewCard>
      </div>
    </section>
  );
}
