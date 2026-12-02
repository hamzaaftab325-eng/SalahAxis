"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CalendarNotice } from "@/components/calendar-notice";
import { DashboardPanel, useDashboard } from "./dashboard";
import { type Location } from "./data";
import { FeatureGrid } from "./feature-grid";
import { Icon } from "./icons";

const initial: Location = { kind: "city", city: "Islamabad", country: "PK" };
const tools = [
  {
    name: "Prayer Times",
    text: "Daily times for your location.",
    icon: "mosque",
    href: "#prayer-times",
  },
  {
    name: "Prayer Calendar",
    text: "Monthly and Ramadan timetables.",
    icon: "calendar",
    href: "#calendar",
  },
  {
    name: "Qibla Finder",
    text: "Calculated direction to the Kaaba.",
    icon: "compass",
    href: "#qibla",
  },
  {
    name: "Hijri Converter",
    text: "Convert between calendar dates.",
    icon: "moon",
    href: "/design-system#converter-preview",
  },
  {
    name: "Asma al-Husna",
    text: "Explore the reading experience.",
    icon: "book",
    href: "/design-system#names-preview",
  },
  {
    name: "Adhan",
    text: "Explore the listening interface.",
    icon: "audio",
    href: "/design-system#adhan-preview",
  },
];
function useHomeMotion(
  root: React.RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let sequence = 0;
    let cleanup = () => {};
    async function start() {
      const id = ++sequence;
      cleanup();
      cleanup = () => {};
      if (!enabled || media.matches) return;
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] =
        await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("lenis"),
        ]);
      if (id !== sequence || !root.current || media.matches) return;
      gsap.registerPlugin(ScrollTrigger);
      const el = root.current;
      const context = gsap.context(() => {
        gsap.fromTo(
          "[data-hero-reveal]",
          { y: 18, opacity: 0.8 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.12,
            duration: 0.8,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
        );
        gsap.utils
          .toArray<HTMLElement>("[data-home-reveal]")
          .forEach((section) =>
            gsap.fromTo(
              section,
              { y: 20 },
              {
                y: 0,
                duration: 0.85,
                ease: "power2.out",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: section,
                  start: "top 92%",
                  once: true,
                },
              },
            ),
          );
      }, el);
      const lenis = new Lenis({
        autoRaf: true,
        smoothWheel: true,
        syncTouch: false,
        duration: 0.9,
      });
      lenis.on("scroll", ScrollTrigger.update);
      el.dataset.motionReady = "true";
      cleanup = () => {
        delete el.dataset.motionReady;
        lenis.destroy();
        context.revert();
      };
    }
    const change = () => {
      void start().catch(() => {});
    };
    change();
    media.addEventListener("change", change);
    return () => {
      sequence++;
      media.removeEventListener("change", change);
      cleanup();
    };
  }, [root, enabled]);
}
export function Home() {
  const root = useRef<HTMLElement>(null);
  const [dark, setDark] = useState(false),
    [motion, setMotion] = useState(true),
    [menu, setMenu] = useState(false);
  const searchDialog = useRef<HTMLDialogElement>(null);
  const searchOpener = useRef<HTMLButtonElement>(null);
  const [search, setSearch] = useState("");
  function closeSearch() {
    searchDialog.current?.close();
    searchOpener.current?.focus({ preventScroll: true });
  }
  const [location, setLocation] = useState<Location>(initial),
    [method, setMethod] = useState("3"),
    [school, setSchool] = useState("1");
  const dash = useDashboard(location, method, school);
  useHomeMotion(root, motion);
  return (
    <main
      ref={root}
      className="home-shell"
      data-theme={dark ? "dark" : "light"}
      data-motion={motion ? "on" : "off"}
    >
      <a href="#home-title" className="home-skip">
        Skip to content
      </a>
      <div className="home-hero">
        <div className="home-hero-art">
          <Image
            src="/home/hero-architecture.webp"
            alt=""
            fill
            priority
            unoptimized
            sizes="(max-width: 780px) 100vw, 70vw"
          />
        </div>
        <header className="home-nav home-wrap">
          <Link href="/" className="home-brand" aria-label="SalahAxis home">
            <Image
              src="/brand/logo-compact-dark.svg"
              alt="SalahAxis"
              width={210}
              height={40}
              unoptimized
              priority
            />
          </Link>
          <button
            type="button"
            className="home-mobile-toggle"
            aria-label={menu ? "Close navigation" : "Open navigation"}
            aria-expanded={menu}
            aria-controls="home-nav-links"
            onClick={() => setMenu((v) => !v)}
          >
            <Icon name="menu" />
          </button>
          <nav
            id="home-nav-links"
            aria-label="Main navigation"
            data-open={menu}
            onKeyDown={(e) => {
              if (e.key === "Escape") setMenu(false);
            }}
          >
            <Link href="/" aria-current="page" onClick={() => setMenu(false)}>
              Home
            </Link>
            <a href="#prayer-times" onClick={() => setMenu(false)}>
              Prayer times
            </a>
            <details className="home-nav-dropdown">
              <summary>
                Calendar <Icon name="chevron" />
              </summary>
              <div>
                <a href="#calendar" onClick={() => setMenu(false)}>
                  Islamic calendar
                </a>
                <Link href="/design-system#calendar-preview">
                  Ramadan schedules
                </Link>
                <Link href="/design-system#converter-preview">
                  Hijri converter
                </Link>
              </div>
            </details>
            <a href="#qibla" onClick={() => setMenu(false)}>
              Qibla
            </a>
            <details className="home-nav-dropdown">
              <summary>
                Islamic tools <Icon name="chevron" />
              </summary>
              <div>
                {tools.map((tool) => (
                  <Link
                    href={tool.href}
                    key={tool.name}
                    onClick={() => setMenu(false)}
                  >
                    {tool.name}
                  </Link>
                ))}
              </div>
            </details>
            <details className="home-nav-dropdown">
              <summary>
                Developers <Icon name="chevron" />
              </summary>
              <div>
                <Link href="/api-viewer">API viewer</Link>
                <Link href="/status">Service status</Link>
                <Link href="/data-notices">Data and licenses</Link>
              </div>
            </details>
            <a href="#about" onClick={() => setMenu(false)}>
              About
            </a>
          </nav>
          <div className="home-nav-actions">
            <button
              ref={searchOpener}
              type="button"
              className="home-icon-button home-search-toggle"
              aria-label="Search SalahAxis"
              onClick={() => {
                searchOpener.current?.focus({ preventScroll: true });
                searchDialog.current?.showModal();
              }}
            >
              <Icon name="search" />
            </button>
            <button
              type="button"
              className="home-icon-button"
              aria-label={dark ? "Light mode" : "Dark mode"}
              aria-pressed={dark}
              onClick={() => setDark((v) => !v)}
            >
              <Icon name={dark ? "sun" : "moon"} />
            </button>
            <a href="#prayer-times" className="home-button home-gold">
              Get started <Icon name="arrow" />
            </a>
          </div>
        </header>
        <dialog
          className="home-search-dialog"
          ref={searchDialog}
          aria-labelledby="home-search-title"
          onKeyDownCapture={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              closeSearch();
            }
          }}
          onCancel={(event) => {
            event.preventDefault();
            closeSearch();
          }}
          onClose={() => searchOpener.current?.focus({ preventScroll: true })}
        >
          <div className="home-search-heading">
            <h2 id="home-search-title">Find a tool</h2>
            <button
              type="button"
              className="home-button home-outline"
              onClick={closeSearch}
            >
              Close
            </button>
          </div>
          <label htmlFor="home-search">Search tools and resources</label>
          <input
            id="home-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div className="home-search-results">
            {[
              ...tools,
              {
                name: "API viewer",
                href: "/api-viewer",
                text: "Developer requests",
                icon: "code",
              },
            ]
              .filter((tool) =>
                (tool.name + " " + tool.text)
                  .toLowerCase()
                  .includes(search.toLowerCase()),
              )
              .map((tool) => (
                <Link key={tool.name} href={tool.href} onClick={closeSearch}>
                  <Icon name={tool.icon} /> {tool.name} <Icon name="arrow" />
                </Link>
              ))}
            {![
              ...tools,
              { name: "API viewer", text: "Developer requests" },
            ].some((tool) =>
              (tool.name + " " + tool.text)
                .toLowerCase()
                .includes(search.toLowerCase()),
            ) && <p role="status">No matching tool.</p>}
          </div>
        </dialog>
        <div className="home-hero-inner home-wrap">
          <div className="home-hero-copy">
            <p className="home-eyebrow" data-hero-reveal>
              Independent Islamic technology
            </p>
            <h1 id="home-title" tabIndex={-1} data-hero-reveal>
              Faith. Time.
              <br />
              <em>Precision.</em>
            </h1>
            <p className="home-intro" data-hero-reveal>
              Accurate prayer times, Qibla direction, Islamic calendars and
              essential tools — built on an independent calculation engine with
              transparency at every step.
            </p>
            <div className="home-actions" data-hero-reveal>
              <a className="home-button home-gold" href="#tools">
                <Icon name="play" /> Explore Tools
              </a>
              <Link
                className="home-button home-hero-outline"
                href="/api-viewer"
              >
                View API
              </Link>
            </div>
            <div className="home-values" data-hero-reveal>
              <span>
                <Icon name="layers" />
                Independent
                <br />
                calculations
              </span>
              <span>
                <Icon name="shield" />
                Transparent
                <br />
                &amp; verifiable
              </span>
              <span>
                <Icon name="bolt" />
                Fast, Modern
                <br />
                &amp; Reliable
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="home-wrap home-dashboard-wrap">
        <DashboardPanel
          {...dash}
          location={location}
          setLocation={setLocation}
          method={method}
          setMethod={setMethod}
          school={school}
          setSchool={setSchool}
        />
      </div>
      <section
        className="home-wrap home-platform-heading"
        aria-labelledby="platform-title"
      >
        <p className="home-eyebrow">The SalahAxis platform</p>
        <h2 id="platform-title">
          Time, direction &amp; <em>daily practice.</em>
        </h2>
        <p>Explore the tools that connect your day to Islamic time.</p>
      </section>
      <FeatureGrid
        daily={dash.data}
        location={location}
        method={method}
        school={school}
      />
      <section
        className="home-wrap home-tool-section home-essential"
        id="tools"
        aria-labelledby="tool-title"
        data-home-reveal
      >
        <div className="home-section-heading">
          <p className="home-eyebrow">A complete Islamic platform</p>
          <h2 id="tool-title">
            Powerful <em>Islamic Tools</em>
          </h2>
          <p>
            A suite of beautifully designed, reliable tools for your daily
            Islamic life.
          </p>
        </div>
        <div className="home-tools">
          {tools.map((tool) => (
            <Link href={tool.href} className="home-tool" key={tool.name}>
              <div className="home-tool-icon">
                {tool.icon === "mosque" ? (
                  <Icon name="mosque" />
                ) : tool.icon === "book" ? (
                  <span
                    lang="ar"
                    dir="rtl"
                    aria-hidden="true"
                    className="home-name-glyph"
                  >
                    الله
                  </span>
                ) : (
                  <Icon name={tool.icon} />
                )}
              </div>
              <div className="home-tool-copy">
                <h3>{tool.name}</h3>
                <p>{tool.text}</p>
              </div>
              <span className="home-tool-arrow">
                <Icon name="arrow" />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section
        className="home-wrap home-trust-wrap"
        id="about"
        data-home-reveal
      >
        <div className="home-trust">
          <div className="home-trust-copy">
            <p className="home-eyebrow">Built on trust</p>
            <h2>Independent. Transparent. Reliable.</h2>
            <p>
              Our own calculation engine, documented methods and source
              provenance.
            </p>
            <Link href="/data-notices">
              Explore data and methodology <Icon name="arrow" />
            </Link>
          </div>
          <div className="home-trust-values">
            <span>
              <Icon name="layers" />
              Independent engine
            </span>
            <span>
              <Icon name="code" />
              Open API contract
            </span>
            <span>
              <Icon name="shield" />
              Verifiable results
            </span>
          </div>
        </div>
      </section>
      <section
        className="home-wrap home-editorial"
        aria-labelledby="guide-title"
      >
        <div className="home-editorial-heading">
          <p className="home-eyebrow">Your daily guide</p>
          <h2 id="guide-title">Understanding Islamic time</h2>
          <p>
            Learn how to use SalahAxis, interpret calculated prayer times and
            choose settings that suit your local practice.
          </p>
        </div>
        <div className="home-guide-grid">
          <article>
            <span className="home-guide-number">01</span>
            <h3>Prayer times for your location</h3>
            <p>
              The daily timetable uses your selected location, local timezone,
              calculation method and Asr convention to calculate Fajr, Dhuhr,
              Asr, Maghrib and Isha. The next-prayer countdown updates as time
              passes. Compare the settings with your local masjid timetable.
            </p>
            <a href="#prayer-times">
              Check your prayer times <Icon name="arrow" />
            </a>
          </article>
          <article>
            <span className="home-guide-number">02</span>
            <h3>Find the Qibla and explore Islamic dates</h3>
            <p>
              The Qibla tool calculates the direction toward the Kaaba from your
              selected coordinates. The Islamic calendar connects Hijri and
              Gregorian dates using a specified calendar method. Calculated
              dates are not local moon-sighting confirmations.
            </p>
            <a href="#qibla">
              Explore Qibla direction <Icon name="arrow" />
            </a>
            <a href="#calendar">
              Explore the calendar <Icon name="arrow" />
            </a>
          </article>
        </div>
      </section>
      <section
        className="home-wrap home-editorial home-methodology"
        aria-labelledby="methodology-title"
      >
        <div className="home-editorial-heading">
          <p className="home-eyebrow">Our approach</p>
          <h2 id="methodology-title">How SalahAxis works</h2>
          <p>
            SalahAxis is an independent Islamic technology platform. Its native
            calculation services use documented astronomical and geographic
            methods, with explicit settings and unavailable states rather than
            invented results.
          </p>
        </div>
        <div className="home-methodology-items">
          <article>
            <Icon name="layers" />
            <h3>Independent calculations</h3>
            <p>
              Prayer times and direction are calculated using our own engine.
            </p>
          </article>
          <article>
            <Icon name="shield" />
            <h3>Transparent limitations</h3>
            <p>
              Calculated guidance is distinguished from authority-confirmed
              religious dates.
            </p>
          </article>
          <article>
            <Icon name="code" />
            <h3>Developer access</h3>
            <p>Explore native responses and supported API operations.</p>
            <Link href="/api-viewer">Open the API viewer</Link>
          </article>
        </div>
        <Link href="/data-notices" className="home-button home-outline">
          Read our data and methodology notices <Icon name="arrow" />
        </Link>
      </section>
      <section
        className="home-wrap home-editorial home-faq"
        aria-labelledby="faq-title"
      >
        <div className="home-editorial-heading">
          <p className="home-eyebrow">Common questions</p>
          <h2 id="faq-title">Frequently asked questions</h2>
        </div>
        <div className="home-faq-list">
          <details>
            <summary>Why can prayer times differ between websites?</summary>
            <p>
              Location, timezone, calculation convention and rounding can affect
              published times. Fajr and Isha may differ when twilight angles
              differ, and Asr depends on the chosen convention.
            </p>
          </details>
          <details>
            <summary>
              How do I change my prayer time calculation method?
            </summary>
            <p>
              Use the Calculation and Asr selectors in the prayer dashboard.
              Choose the convention used by your local community.
            </p>
          </details>
          <details>
            <summary>Does SalahAxis confirm local moon sightings?</summary>
            <p>
              No. The displayed calendar dates are calculated guidance. Some
              communities use local sightings and others use calculations.
              Follow the masjid you pray at if unsure.
            </p>
          </details>
          <details>
            <summary>Can developers use the SalahAxis API?</summary>
            <p>
              The API viewer exposes supported native calculated operations.
              Consult the data notices and service status for limitations.
            </p>
          </details>
        </div>
      </section>
      <div className="home-wrap home-calendar-note">
        <CalendarNotice />
      </div>
      <footer className="home-footer">
        <div className="home-wrap home-footer-grid">
          <div>
            <Image
              src="/brand/logo-compact-dark.svg"
              width={210}
              height={40}
              alt="SalahAxis"
              unoptimized
            />
            <p>Faith. Time. Precision.</p>
            <small>Calculated guidance, not authority-certified dates.</small>
          </div>
          <div>
            <h3>Tools</h3>
            {tools.map((t) => (
              <Link href={t.href} key={t.name}>
                {t.name}
              </Link>
            ))}
          </div>
          <div>
            <h3>Developers</h3>
            <Link href="/api-viewer">API viewer</Link>
            <Link href="/status">Service status</Link>
            <Link href="/design-system">Design system</Link>
          </div>
          <div>
            <h3>Company</h3>
            <a href="#about">About</a>
            <button type="button" onClick={() => setDark((v) => !v)}>
              {dark ? "Light" : "Dark"} appearance
            </button>
            <button
              type="button"
              aria-pressed={motion}
              onClick={() => setMotion((v) => !v)}
            >
              {motion ? "Disable" : "Enable"} motion
            </button>
            <Link href="/data-notices">Data and licenses</Link>
          </div>
          <div className="home-footer-update">
            <h3>Stay Updated</h3>
            <p>Explore service status, tools and project updates.</p>
            <Link className="home-button home-gold" href="/status">
              Service updates <Icon name="arrow" />
            </Link>
          </div>
        </div>
        <div className="home-wrap home-footer-bottom">
          <span>© SalahAxis</span>
          <span>Independent Islamic technology</span>
        </div>
      </footer>
    </main>
  );
}
