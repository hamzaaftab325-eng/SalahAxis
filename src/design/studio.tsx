"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import Image from "next/image";
import { Orbit, useDesignMotion } from "./motion";
import { ContentPreviews } from "./content-previews";
import { FeaturePreviews } from "./feature-previews";
import { CalendarNotice } from "@/components/calendar-notice";
import { Badge, Button, ButtonLink } from "./components";
import { PrimitiveCatalog } from "./primitive-catalog";
import { SystemCatalog } from "./system-catalog";
import { ControlCatalog } from "./control-catalog";
import { PatternCatalog } from "./patterns";
import { SiteCatalog } from "./site-catalog";
import { FoundationReference } from "./foundation-reference";

const tools = [
  {
    title: "Prayer times",
    detail: "Solar calculations, method settings and local civil time.",
    label: "Native API",
    href: "/v1/timings/01-12-2026?latitude=33.6844&longitude=73.0479&method=1",
    symbol: "01",
  },
  {
    title: "Hijri calendar",
    detail: "Calculated dates, conversions and Ramadan planning.",
    label: "Native API",
    href: "/v1/gToH/01-12-2026",
    symbol: "02",
  },
  {
    title: "Qibla direction",
    detail:
      "Independent true-north bearing. Device compass follows in Phase 09.",
    label: "Static bearing",
    href: "/v1/qibla/33.6844/73.0479",
    symbol: "03",
  },
  {
    title: "Asma al-Husna",
    detail: "Explore the reading experience and Arabic typography.",
    label: "Design preview",
    href: "#names-preview",
    symbol: "04",
  },
  {
    title: "Adhan",
    detail: "Explore the audio player and listening preferences.",
    label: "Design preview",
    href: "#adhan-preview",
    symbol: "05",
  },
  {
    title: "Developer API",
    detail: "Inspect the independent calculation infrastructure.",
    label: "Engineering",
    href: "/status",
    symbol: "06",
  },
] as const;

export function Studio({ showcase = false }: { showcase?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [dark, setDark] = useState(false);
  const [motion, setMotion] = useState(true);
  const [rtl, setRtl] = useState(false);
  const [city, setCity] = useState("Islamabad");
  const [date, setDate] = useState("2026-12-01");
  const [school, setSchool] = useState("1");
  const [state, setState] = useState("empty");
  useDesignMotion(root, motion);
  const query = new URLSearchParams({
    city,
    country: "PK",
    method: "1",
    school,
  });
  return (
    <main
      ref={root}
      className="sa-shell sa-studio"
      data-theme={dark ? "dark" : "light"}
      data-motion={motion ? "on" : "off"}
    >
      <a className="sa-skip" href="#main-title">
        Skip to content
      </a>
      <header className="sa-header sa-wrap">
        <Link className="sa-brand" href="/" aria-label="SalahAxis home">
          <Image
            className="sa-brand-logo"
            src={
              dark
                ? "/brand/logo-compact-dark.svg"
                : "/brand/logo-compact-light.svg"
            }
            alt="SalahAxis"
            width={224}
            height={43}
            unoptimized
            priority
          />
        </Link>
        <nav className="sa-nav" aria-label="Main navigation">
          <a href="#primitives">Primitives</a>
          <a href="#icons">Icons</a>
          <a href="#product-specimens">Products</a>
          <Link href="/design-system">Design system</Link>
          <Link href="/status">API status</Link>
        </nav>
        <Button
          type="button"
          variant="subtle"
          aria-pressed={dark}
          onClick={() => setDark(!dark)}
        >
          {dark ? "Light mode" : "Dark mode"}
        </Button>
      </header>
      <section className="sa-hero sa-wrap" aria-labelledby="main-title">
        <div data-sa-reveal>
          <p className="sa-kicker">
            <span /> Independent Islamic technology
          </p>
          <h1 id="main-title" tabIndex={-1}>
            {showcase ? "Designed with intention." : "Faith. Time. Precision."}
          </h1>
          <p className="sa-lead">
            The SalahAxis component library. Explore the foundations, controls,
            interaction states and Islamic product specimens before composing
            production pages.
          </p>
          <div className="sa-actions">
            <ButtonLink href="#components">
              Explore components <span aria-hidden="true">↗</span>
            </ButtonLink>
            <Link
              className="sa-button sa-button-subtle"
              href="/status"
              prefetch={false}
            >
              View API health
            </Link>
          </div>
          <p className="sa-small">
            Engineering preview · Calculated results, not authority-confirmed
            religious dates.
          </p>
        </div>
        <div className="sa-hero-panel" data-sa-reveal>
          <p className="sa-kicker">The axis of time &amp; direction</p>
          <Orbit motion={motion} />
          <p lang="ar" dir="rtl" className="sa-arabic">
            الصلاة نور
          </p>
          <p className="sa-small">Original vector motion · Play on demand</p>
        </div>
      </section>
      <section
        className="sa-wrap sa-section"
        id="tools"
        aria-labelledby="tools-title"
      >
        <div className="sa-section-head">
          <div>
            <p className="sa-kicker">01 / The toolkit</p>
            <h2 id="tools-title">Everything in its place.</h2>
          </div>
          <p>
            Six experiences, one consistent design language. Native API links
            are live; full tools arrive in Phase 09.
          </p>
        </div>
        <div className="sa-tools grid">
          {tools.map((tool) => (
            <article className="sa-card" key={tool.title}>
              <span className="sa-card-number">{tool.symbol}</span>
              <h3>{tool.title}</h3>
              <p>{tool.detail}</p>
              <div className="sa-card-footer">
                <Badge>{tool.label}</Badge>
                {tool.href && (
                  <a
                    href={tool.href}
                    className="sa-link"
                    aria-label={"Open " + tool.title}
                  >
                    Open ↗
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
      <section
        className="sa-wrap sa-section"
        id="components"
        aria-labelledby="components-title"
      >
        <div className="sa-section-head">
          <div>
            <p className="sa-kicker">02 / Component system</p>
            <h2 id="components-title">Built to be useful.</h2>
          </div>
          <p>
            Interactive prototypes use real controls. No invented prayer
            schedule or unapproved religious content.
          </p>
        </div>
        <div className="sa-lab-grid">
          <article className="sa-card" dir={rtl ? "rtl" : "ltr"}>
            <div className="sa-card-heading">
              <h3>{rtl ? "إعدادات الصلاة" : "Prayer settings"}</h3>
              <Button
                type="button"
                variant="subtle"
                aria-pressed={rtl}
                onClick={() => setRtl(!rtl)}
              >
                {rtl ? "English LTR" : "Arabic RTL"}
              </Button>
            </div>
            <label className="sa-label" htmlFor="sa-city">
              {rtl ? "المدينة" : "City"}
            </label>
            <select
              id="sa-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              <option>Islamabad</option>
              <option>Karachi</option>
              <option>Lahore</option>
            </select>
            <label className="sa-label" htmlFor="sa-date">
              {rtl ? "التاريخ" : "Date"}
            </label>
            <input
              id="sa-date"
              type="date"
              min="1801-01-01"
              max="2099-12-31"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <label className="sa-label" htmlFor="sa-school">
              {rtl ? "طريقة العصر" : "Asr convention"}
            </label>
            <select
              id="sa-school"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
            >
              <option value="1">Hanafi</option>
              <option value="0">Standard</option>
            </select>
            {date ? (
              <a
                className="sa-button sa-button-primary"
                href={"/v1/timingsByCity/" + date + "?" + query}
              >
                {rtl ? "عرض نتائج الحساب" : "Open calculated JSON"}
              </a>
            ) : (
              <p className="sa-small">Choose a date to continue.</p>
            )}
          </article>
          <article className="sa-card">
            <h3>Prayer timetable</h3>
            <p className="sa-small">Component state preview — not live times</p>
            <label className="sa-label" htmlFor="sa-state">
              Preview state
            </label>
            <select
              id="sa-state"
              value={state}
              onChange={(e) => setState(e.target.value)}
            >
              <option value="empty">Empty</option>
              <option value="loading">Loading</option>
              <option value="error">Unavailable</option>
            </select>
            <div className="sa-feedback" role="status">
              {state === "loading" ? (
                <>
                  <span className="sa-skeleton" />
                  <span>Loading schedule preview</span>
                </>
              ) : state === "error" ? (
                "The schedule is unavailable. Check your settings."
              ) : (
                "Choose your location to see a calculated schedule."
              )}
            </div>
            <table className="sa-table">
              <caption>Prayer row component preview</caption>
              <thead>
                <tr>
                  <th scope="col">Prayer</th>
                  <th scope="col">Time</th>
                </tr>
              </thead>
              <tbody>
                {["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].map((p) => (
                  <tr key={p}>
                    <th scope="row">{p}</th>
                    <td>—</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
        </div>
      </section>
      <SiteCatalog />
      <FoundationReference dark={dark} />
      <PrimitiveCatalog />
      <ControlCatalog />
      <SystemCatalog />
      <PatternCatalog />
      <ContentPreviews />
      <FeaturePreviews />
      <section className="sa-wrap sa-section" aria-labelledby="identity-title">
        <div className="sa-section-head">
          <div>
            <p className="sa-kicker">05 / Identity &amp; motion</p>
            <h2 id="identity-title">Quiet by design.</h2>
          </div>
          <p>
            Self-hosted typography, original geometry and optional animation.
          </p>
        </div>
        <div className="sa-lab-grid">
          <article className="sa-card">
            <h3>Brand assets</h3>
            <div className="sa-swatches" aria-label="Brand color palette">
              <span className="sa-swatch-pine">
                Pine
                <br />
                #102D29
              </span>
              <span className="sa-swatch-emerald">
                Emerald
                <br />
                #1F6957
              </span>
              <span className="sa-swatch-gold">
                Gold
                <br />
                #D9BB85
              </span>
              <span className="sa-swatch-ivory">
                Ivory
                <br />
                #F7F6F0
              </span>
              <span className="sa-swatch-night">
                Night
                <br />
                #14222B
              </span>
            </div>
            <p className="sa-actions">
              <a className="sa-link" href="/brand/logo-light.svg">
                Light SVG
              </a>
              <a className="sa-link" href="/brand/logo-dark.svg">
                Dark SVG
              </a>
              <a className="sa-link" href="/brand/logo-mono.svg">
                Monochrome SVG
              </a>
            </p>
          </article>
          <article className="sa-card">
            <h3>Motion preferences</h3>
            <p>
              GSAP entrance transitions, Lenis smooth scrolling, and an original
              Lottie orbit. System reduced-motion preferences take priority.
            </p>
            <Button
              type="button"
              variant="subtle"
              aria-pressed={motion}
              onClick={() => setMotion(!motion)}
            >
              {motion ? "Disable motion" : "Enable motion"}
            </Button>
            <p lang="ar" dir="rtl" className="sa-arabic">
              الوقت والاتجاه
            </p>
            <p className="sa-small">Manrope · Noto Sans Arabic</p>
          </article>
        </div>
      </section>
      <div className="sa-wrap sa-section">
        <CalendarNotice />
      </div>
      <footer className="sa-wrap sa-footer">
        <span>SalahAxis · Faith. Time. Precision.</span>
        <Link href="/data-notices">Data &amp; licensing notices</Link>
        <Link href="/status">API health</Link>
      </footer>
    </main>
  );
}
