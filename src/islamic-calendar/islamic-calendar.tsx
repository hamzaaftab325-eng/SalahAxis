"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ProductHeader,
  ProductShell,
  SiteFooter,
  SitePreferences,
} from "@/design/site-shell";
import { useSiteMotion, useSiteTheme } from "@/design/site-theme";
import { Container, Section, Surface } from "@/design/layouts";
import { Button, Field, Select, TextInput } from "@/design/components";
import { Feedback } from "@/design/site-primitives";
import { CalendarNotice } from "@/components/calendar-notice";
import {
  convertDate,
  gregorianLabel,
  hijriLabel,
  iso,
  loadMonth,
  localToday,
  months,
  shiftMonth,
  type CalendarRow,
  type Method,
  type Period,
} from "./data";
import { MonthGrid } from "./month-grid";
import { Converter } from "./converter";

type Query = { method: Method; period: Period | null; revision: number };
type Load =
  | { query: Query; error: string }
  | { query: Query; rows: CalendarRow[]; period: Period; today: string };

function MonthJump({
  period,
  onChange,
}: {
  period: Period | null;
  onChange: (period: Period) => void;
}) {
  const [month, setMonth] = useState(period?.month ?? 0);
  const [year, setYear] = useState(period ? String(period.year) : "");
  return (
    <form
      className="ic-jump"
      onSubmit={(event) => {
        event.preventDefault();
        const value = Number(year);
        if (
          month >= 1 &&
          month <= 12 &&
          Number.isInteger(value) &&
          value >= 1 &&
          value <= 9998
        )
          onChange({ month, year: value });
      }}
    >
      <Field id="ic-month" label="Hijri month">
        <Select
          id="ic-month"
          value={month}
          required
          onChange={(event) => setMonth(Number(event.target.value))}
        >
          <option value={0} disabled>
            Choose month
          </option>
          {months.map((name, index) => (
            <option key={name} value={index + 1}>
              {name}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="ic-year" label="Hijri year">
        <TextInput
          id="ic-year"
          type="number"
          inputMode="numeric"
          min={1}
          max={9998}
          required
          value={year}
          onChange={(event) => setYear(event.target.value)}
        />
      </Field>
      <Button type="submit">Go</Button>
    </form>
  );
}

export function IslamicCalendar({ year }: { year: number }) {
  const { dark, toggleTheme } = useSiteTheme();
  const { motion } = useSiteMotion();
  const [query, setQuery] = useState<Query>({
    method: "UAQ",
    period: null,
    revision: 0,
  });
  const [load, setLoad] = useState<Load | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selection, setSelection] = useState<{
    query: Query;
    day: number;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const today = localToday();
        const period =
          query.period ??
          (await convertDate("gToH", today, query.method, controller.signal))
            .date;
        const rows = await loadMonth(period, query.method, controller.signal);
        if (!controller.signal.aborted) setLoad({ query, rows, period, today });
      } catch {
        if (!controller.signal.aborted)
          setLoad({
            query,
            error: "Calendar unavailable. Try another month or method.",
          });
      }
    }
    void refresh();
    return () => controller.abort();
  }, [query]);

  const current = load?.query === query ? load : null;
  const ready = current && "rows" in current ? current : null;
  const period = ready?.period ?? query.period;
  const rows = ready?.rows ?? [];
  const first = rows[0];
  const last = rows.at(-1);
  const todayRow = rows.find((row) => iso(row.gregorian) === ready?.today);
  const day =
    selection?.query === query
      ? selection.day
      : (todayRow?.hijri.date.day ?? 1);
  const selected = rows[day - 1];
  const events = rows.filter((row) => row.events.length > 0);
  function navigate(next: Period | null) {
    setQuery((value) => ({
      ...value,
      period: next,
      revision: value.revision + 1,
    }));
  }

  return (
    <ProductShell
      className="lp-shell ic-shell"
      dark={dark}
      motion={motion}
      skipTo="#ic-title"
      header={
        <ProductHeader
          activePath="/islamic-calendar"
          dark={dark}
          toggleTheme={toggleTheme}
        />
      }
      footer={<SiteFooter year={year} preferences={<SitePreferences />} />}
    >
      <Container>
        <section className="ic-intro" aria-labelledby="ic-title">
          <div>
            <p className="lp-eyebrow">The Hijri year</p>
            <h1 id="ic-title">Islamic calendar</h1>
            <p>Explore the lunar months, important dates and daily context.</p>
          </div>
          <a href="#date-converter">Convert a date ↓</a>
          <Image
            className="ic-intro-art"
            src="/islamic-calendar/crescent.avif"
            alt=""
            width={640}
            height={360}
            sizes="(min-width: 360px) and (max-width: 540px) 72px, 1px"
          />
        </section>
        <section className="ic-workspace" aria-label="Calendar workspace">
          <Surface variant="product" className="ic-month-panel">
            <div className="ic-month-heading">
              <div aria-live="polite">
                <p className="lp-eyebrow">Calculated Hijri calendar</p>
                <h2>
                  {period
                    ? months[period.month - 1] + " " + period.year + " AH"
                    : "Current month"}
                </h2>
                {first && last && (
                  <p>
                    {gregorianLabel(first.gregorian)} –{" "}
                    {gregorianLabel(last.gregorian)}
                  </p>
                )}
              </div>
              <div className="ic-navigation">
                <Button
                  aria-label="Previous month"
                  disabled={!period || !shiftMonth(period, -1)}
                  onClick={() => period && navigate(shiftMonth(period, -1))}
                >
                  ←
                </Button>
                <Button onClick={() => navigate(null)}>Today</Button>
                <Button
                  aria-label="Next month"
                  disabled={!period || !shiftMonth(period, 1)}
                  onClick={() => period && navigate(shiftMonth(period, 1))}
                >
                  →
                </Button>
              </div>
            </div>
            <Button
              className="ic-filter-toggle"
              aria-expanded={filtersOpen}
              aria-controls="ic-filters"
              onClick={() => setFiltersOpen((value) => !value)}
            >
              <span>Month &amp; method</span>
              <span>
                {query.method === "UAQ" ? "Umm al-Qura" : "Mathematical Hijri"}{" "}
                {filtersOpen ? "▴" : "▾"}
              </span>
            </Button>
            <div
              id="ic-filters"
              className="ic-controls"
              data-expanded={filtersOpen}
            >
              <MonthJump
                key={period ? period.year + "/" + period.month : "current"}
                period={period}
                onChange={(value) => {
                  navigate(value);
                  setFiltersOpen(false);
                }}
              />
              <Field id="ic-method" label="Calendar method">
                <Select
                  id="ic-method"
                  value={query.method}
                  onChange={(event) =>
                    setQuery((value) => ({
                      ...value,
                      method:
                        event.target.value === "MATHEMATICAL"
                          ? "MATHEMATICAL"
                          : "UAQ",
                      period: period ?? null,
                    }))
                  }
                >
                  <option value="UAQ">Umm al-Qura</option>
                  <option value="MATHEMATICAL">Mathematical Hijri</option>
                </Select>
              </Field>
            </div>
            <div className="ic-grid-frame" aria-busy={!current}>
              {!current && <Feedback>Loading calculated dates…</Feedback>}
              {current && "error" in current && (
                <Feedback tone="error" retry={() => navigate(query.period)}>
                  {current.error}
                </Feedback>
              )}
              {ready && !rows.length && (
                <Feedback tone="empty">
                  No dates returned for this month.
                </Feedback>
              )}
              {ready && rows.length > 0 && (
                <MonthGrid
                  rows={rows}
                  selected={day}
                  today={ready.today}
                  onSelect={(value) => setSelection({ query, day: value })}
                />
              )}
            </div>
            <div className="ic-legend">
              <span>✓ Selected day</span>
              <span>
                <u>Today</u>
              </span>
              <span>
                <i className="ic-event-dot" aria-hidden="true" /> Event
              </span>
              <span>Hijri day / Gregorian date</span>
            </div>
          </Surface>
          <aside className="ic-side" aria-label="Selected day and events">
            <Surface variant="product" className="ic-day-panel">
              <Image
                className="ic-lunar-art"
                src="/islamic-calendar/crescent.avif"
                alt=""
                width={640}
                height={360}
                sizes="(max-width: 540px) 1px, (max-width: 900px) 45vw, 400px"
              />
              <p className="lp-eyebrow">Selected day</p>
              <div aria-live="polite">
                {selected ? (
                  <>
                    <h2>{hijriLabel(selected.hijri.date)}</h2>
                    <p>{gregorianLabel(selected.gregorian)}</p>
                    <p className="ic-status">
                      Calculated · not locally confirmed
                    </p>
                    <h3 className="ic-event-heading">Events on this day</h3>
                    {selected.events.length ? (
                      <ul>
                        {selected.events.map((event) => (
                          <li key={event.id}>{event.name} — calculated</li>
                        ))}
                      </ul>
                    ) : (
                      <p>No listed events for this day.</p>
                    )}
                  </>
                ) : (
                  <p>Choose a date when the calendar is available.</p>
                )}
              </div>
            </Surface>
            <Surface
              variant="product"
              className={
                events.length
                  ? "ic-events-panel"
                  : "ic-events-panel ic-events-empty"
              }
            >
              <h3>Events this month</h3>
              {ready && events.length ? (
                <ul>
                  {events.map((row) => (
                    <li key={row.hijri.date.day}>
                      <Button
                        variant="ghost"
                        onClick={() =>
                          setSelection({ query, day: row.hijri.date.day })
                        }
                      >
                        <strong>{row.hijri.date.day}</strong>
                        <span>
                          {row.events.map((event) => event.name).join(", ")}
                        </span>
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  {ready ? "No listed events this month." : "Dates pending."}
                </p>
              )}
            </Surface>
          </aside>
        </section>
        <Section density="compact" className="ic-support">
          <div id="date-converter">
            <Converter key={query.method} method={query.method} />
          </div>
          <CalendarNotice />
        </Section>
        <Section density="compact" className="ic-education">
          <Image
            className="ic-phases-art"
            src="/islamic-calendar/moon-phases.avif"
            alt=""
            width={768}
            height={432}
            sizes="(max-width: 900px) 92vw, 520px"
            loading="lazy"
          />
          <div>
            <p className="lp-eyebrow">Understanding the Hijri calendar</p>
            <h2>Time, guided by the moon.</h2>
            <p>
              Hijri months follow a lunar rhythm. Months contain 29 or 30 days,
              and local observation may differ from a calculated civil date.
            </p>
            <p>
              Calculated dates follow the selected convention. Predicted dates
              are estimates; locally confirmed dates require a verified named
              authority and source. No local confirmations are supplied here.
            </p>
            <p>Illustration only — not live moon-phase or sighting evidence.</p>
            <Link href="/data-notices">Read about our data sources →</Link>
          </div>
        </Section>
        <Section density="compact" className="ic-related">
          <h2>Continue your daily practice</h2>
          <Link href="/prayer-times">Prayer Times planner →</Link>
          <Link href="/qibla-finder">Qibla Finder →</Link>
          <Link href="/api-viewer">Developer API →</Link>
        </Section>
      </Container>
    </ProductShell>
  );
}
