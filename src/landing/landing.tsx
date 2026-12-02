"use client";

import Image from "next/image";
import Link from "next/link";
import {
  memo,
  useCallback,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Button, ButtonLink, Select, TextInput } from "@/design/components";
import { Icon, type IconName } from "./icons";
import { LocationPicker } from "./location-picker";
import { Countdown, SolarJourney } from "@/design/product";
import { Reveal } from "@/design/reveal";
import { faq } from "./content";
import {
  countdown,
  hijriLabel,
  iso,
  localTime,
  queryFor,
  type Dashboard,
  type Location,
} from "./data";
import {
  intervalSeconds,
  remainingSeconds,
  usePrayerDashboard,
} from "./dashboard";

const initialLocation: Location = {
  kind: "city",
  city: "Islamabad",
  country: "PK",
};
const navigation = [
  { label: "Home", href: "#top" },
  { label: "Prayer Times", href: "#prayer-times" },
  { label: "Qibla Finder", href: "#qibla" },
  { label: "Islamic Calendar", href: "#calendar" },
  { label: "Developers", href: "#developers" },
  { label: "About", href: "#about" },
];
const resources = [
  ...navigation,
  { label: "Solar Journey", href: "#solar" },
  { label: "Hijri Converter", href: "#converter" },
  { label: "API Explorer", href: "/api-viewer" },
  { label: "Service Status", href: "/status" },
  { label: "Data and Licensing Notices", href: "/data-notices" },
];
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

function viewer(path: string) {
  return "/api-viewer?request=" + encodeURIComponent(path);
}

function subscribeTheme(callback: () => void) {
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function prefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function Search({ closeSearch }: { closeSearch: () => void }) {
  const [query, setQuery] = useState("");
  const id = useId();
  const results = resources.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section
      id="lp-search-panel"
      className="lp-search-inline lp-wrap"
      aria-labelledby={id}
      onKeyDownCapture={(event) => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          closeSearch();
        }
      }}
    >
      <div className="lp-search-heading">
        <h2 id={id}>Search SalahAxis</h2>
        <Button
          variant="ghost"
          className="lp-icon-button"
          aria-label="Close search"
          onClick={closeSearch}
        >
          <Icon name="close" />
        </Button>
      </div>
      <label htmlFor="lp-search-input">Search tools and resources</label>
      <TextInput
        id="lp-search-input"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="lp-search-links">
        {results.map((item) => (
          <Link key={item.label} href={item.href} onClick={closeSearch}>
            {item.label}
            <Icon name="arrow" />
          </Link>
        ))}
        {!results.length && <p>No matching resources.</p>}
      </div>
    </section>
  );
}

function BrandLockup({ dark }: { dark: boolean }) {
  return (
    <Link href="/" className="lp-logo" aria-label="SalahAxis home">
      <Image
        src={dark ? "/brand/mark-dark.svg" : "/brand/mark-light.svg"}
        alt=""
        width={40}
        height={40}
        unoptimized
      />
      <span>SalahAxis</span>
    </Link>
  );
}

const menuLinks: Record<string, readonly { label: string; href: string }[]> = {
  "Prayer Times": [
    { label: "Prayer Times planner", href: "/prayer-times" },
    { label: "Today's prayer times", href: "#prayer-times" },
    { label: "Solar Journey", href: "#solar" },
  ],
  "Islamic Calendar": [
    { label: "Islamic Calendar", href: "#calendar" },
    { label: "Hijri Converter", href: "#converter" },
  ],
  Developers: [
    { label: "Developer platform", href: "#developers" },
    { label: "API Explorer", href: "/api-viewer" },
    { label: "Service Status", href: "/status" },
    { label: "Data and Licensing Notices", href: "/data-notices" },
  ],
};

function Header({
  dark,
  toggleTheme,
}: {
  dark: boolean;
  toggleTheme: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchTrigger = useRef<HTMLButtonElement>(null);
  function closeSearch() {
    setSearchOpen(false);
    searchTrigger.current?.focus({ preventScroll: true });
  }
  return (
    <header className="lp-header" id="top">
      <div className="lp-wrap lp-nav">
        <BrandLockup dark={dark} />
        <span className="lp-brand-description">
          Independent Islamic Technology
        </span>
        <nav id="lp-navigation" aria-label="Main navigation" data-open={open}>
          {navigation.map((item, index) => {
            const children = menuLinks[item.label];
            return children ? (
              <details
                className="lp-nav-dropdown"
                name="lp-nav-dropdown"
                key={item.href}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    event.currentTarget.open = false;
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.currentTarget.open = false;
                    event.currentTarget.querySelector("summary")?.focus();
                  }
                }}
              >
                <summary>
                  {item.label}
                  <Icon name="chevron" />
                </summary>
                <div className="lp-dropdown-links">
                  {children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={(event) => {
                        const parent = event.currentTarget.closest("details");
                        if (parent) parent.open = false;
                        setOpen(false);
                      }}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              </details>
            ) : (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={index === 0 ? "page" : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
        <div className="lp-header-actions">
          <Button
            ref={searchTrigger}
            variant="ghost"
            className="lp-icon-button"
            aria-label="Search SalahAxis"
            aria-expanded={searchOpen}
            aria-controls={searchOpen ? "lp-search-panel" : undefined}
            onClick={() => {
              setOpen(false);
              setSearchOpen((value) => !value);
            }}
          >
            <Icon name="search" />
          </Button>
          <Button
            variant="ghost"
            className="lp-icon-button"
            aria-label={dark ? "Light mode" : "Dark mode"}
            aria-pressed={dark}
            onClick={toggleTheme}
          >
            <Icon name={dark ? "sun" : "moon"} />
          </Button>
          <ButtonLink href="#tools" className="lp-outline lp-header-explore">
            Explore Tools
          </ButtonLink>
          <ButtonLink href="#prayer-times" className="lp-gold lp-header-cta">
            View Prayer Times
            <Icon name="arrow" />
          </ButtonLink>
          <Button
            variant="ghost"
            className="lp-icon-button lp-mobile-menu"
            aria-controls="lp-navigation"
            aria-expanded={open}
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => {
              setSearchOpen(false);
              setOpen((value) => !value);
            }}
          >
            <Icon name={open ? "close" : "menu"} />
          </Button>
        </div>
        <ButtonLink href="#prayer-times" className="lp-gold lp-mobile-cta">
          View Prayer Times
          <Icon name="arrow" />
        </ButtonLink>
      </div>
      {searchOpen && <Search closeSearch={closeSearch} />}
    </header>
  );
}

function Hero() {
  return (
    <section className="lp-hero" aria-labelledby="lp-title">
      <div className="lp-hero-image">
        <Image
          src="/landing/hero-architecture.webp"
          fill
          priority
          sizes="100vw"
          alt="Illustrated view of the Kaaba framed by a carved Islamic arch"
        />
      </div>
      <div className="lp-wrap lp-hero-grid">
        <div className="lp-hero-copy">
          <p className="lp-eyebrow">Faith. Time. Precision.</p>
          <h1 id="lp-title">
            The rhythm
            <br />
            of <em>your day.</em>
          </h1>
          <p className="lp-hero-description">
            Prayer times, Qibla direction, Islamic calendar and essential tools
            — built on an independent calculation engine with transparent
            methods.
          </p>
          <div className="lp-actions">
            <ButtonLink href="#prayer-times" className="lp-gold">
              View Prayer Times
              <Icon name="arrow" />
            </ButtonLink>
            <ButtonLink href="#tools" className="lp-outline">
              Explore Tools
            </ButtonLink>
          </div>
          <div className="lp-values">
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
              methodology
            </span>
            <span>
              <Icon name="compass" />
              Purposeful
              <br />
              design
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function PrayerPanel({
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
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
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
  function locate() {
    if (!navigator.geolocation) {
      setLocationError("Location is not available in this browser.");
      return;
    }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          kind: "coordinates",
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
        });
        setLocating(false);
      },
      () => {
        setLocationError(
          "Location permission or position unavailable. Choose a city instead.",
        );
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }
  return (
    <section
      id="prayer-times"
      className="lp-wrap lp-prayer"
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
        <div className="lp-feedback" role="status">
          <p>
            Calculation unavailable. Check your selected location and settings.
          </p>
          <Button className="lp-outline" onClick={refresh}>
            Retry calculation
          </Button>
        </div>
      ) : !data ? (
        <p className="lp-feedback" role="status">
          Calculating local prayer times…
        </p>
      ) : null}
      <div className="lp-prayer-body">
        <div className="lp-prayer-instrument">
          <Countdown
            prayer={data?.next?.prayer ?? null}
            remainingSeconds={remainingSeconds(data, now)}
            intervalSeconds={intervalSeconds(data, now)}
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
            {monthly ? (
              <Link href={viewer(monthly)}>
                View Full Prayer Timetable
                <Icon name="arrow" />
              </Link>
            ) : (
              <span>Timetable available after calculation</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Tools({ data }: { data: Dashboard | null }) {
  const bearing = data
    ? "/v1/qibla/" +
      data.coordinates.latitude +
      "/" +
      data.coordinates.longitude
    : null;
  const date = data ? iso(data.date) : null;
  const sunrise = data?.timings.Sunrise ?? null;
  const sunset = data?.timings.Sunset ?? null;
  const duration =
    sunrise && sunset && sunset.epochMs > sunrise.epochMs
      ? (sunset.epochMs - sunrise.epochMs) / 60000
      : null;
  return (
    <section
      className="lp-wrap lp-tools lp-section"
      id="tools"
      aria-labelledby="lp-tools-title"
    >
      <div className="lp-tools-intro">
        <p className="lp-eyebrow">Essential Islamic tools</p>
        <h2 id="lp-tools-title">Time, direction and daily practice.</h2>
        <p>
          A collection of practical tools to help you stay connected with your
          prayers, Qibla, dates and Islamic knowledge.
        </p>
      </div>
      <article className="lp-feature lp-compass" id="qibla">
        <Image
          src="/landing/qibla-art.webp"
          width={1536}
          height={1024}
          alt=""
        />
        <div className="lp-feature-copy">
          <span className="lp-feature-category">Direction</span>
          <h3>Qibla Finder</h3>
          <p>Find the calculated direction of the Kaaba from your location.</p>
          {bearing ? (
            <Link href={viewer(bearing)}>
              Find Qibla Direction
              <Icon name="arrow" />
            </Link>
          ) : (
            <a href="#prayer-times">
              Choose your location
              <Icon name="arrow" />
            </a>
          )}
        </div>
      </article>
      <article className="lp-feature lp-solar" id="solar">
        <Image
          src="/landing/solar-art.webp"
          width={1536}
          height={1024}
          alt=""
        />
        <div className="lp-feature-copy">
          <span className="lp-feature-category">Astronomy</span>
          <h3>The Solar Journey</h3>
          <p>Explore sunrise, sunset and daylight duration.</p>
          <details className="lp-solar-details">
            <summary>Explore Today’s Solar Journey</summary>
            <SolarJourney
              sunrise={localTime(sunrise)}
              sunset={localTime(sunset)}
              solarNoon={null}
              daylightMinutes={duration}
              progress={null}
            />
            <small>
              Solar noon is not inferred from the Dhuhr prayer time.
            </small>
          </details>
        </div>
      </article>
      <div className="lp-mini-tools">
        <Link
          className="lp-mini-tool"
          id="calendar"
          href={date ? viewer("/v1/gToH/" + date) : "#prayer-times"}
        >
          <Icon name="calendar" />
          <span>
            <strong>Islamic Calendar</strong>
            <span>Explore calculated Hijri dates and Islamic months.</span>
          </span>
          <Icon name="arrow" />
        </Link>
        <Link
          className="lp-mini-tool"
          id="converter"
          href={
            date
              ? viewer("/v1/gToH/" + date)
              : "/design-system#converter-preview"
          }
        >
          <Icon name="convert" />
          <span>
            <strong>Hijri Converter</strong>
            <span>Convert between Hijri and Gregorian dates.</span>
          </span>
          <Icon name="arrow" />
        </Link>
        <Link className="lp-mini-tool" href="/api-viewer">
          <Icon name="code" />
          <span>
            <strong>SalahAxis API</strong>
            <span>Integrate Islamic calculations into your applications.</span>
          </span>
          <Icon name="arrow" />
        </Link>
      </div>
    </section>
  );
}

function Methodology() {
  return (
    <section className="lp-trust" id="about" aria-labelledby="lp-about-title">
      <div className="lp-wrap lp-trust-grid">
        <div className="lp-trust-copy">
          <p className="lp-eyebrow">Built on transparency</p>
          <h2 id="lp-about-title">
            Independent <em>by design.</em>
          </h2>
          <p>
            SalahAxis is an independent Islamic technology platform. Our mission
            is to make Islamic time, direction and knowledge more accessible
            through documented mathematics, transparent settings and thoughtful
            design.
          </p>
        </div>
        <div className="lp-trust-art">
          <Image
            src="/landing/trust-art.webp"
            fill
            sizes="(max-width: 900px) 100vw, 45vw"
            alt=""
          />
        </div>
        <div className="lp-pillar-grid">
          {(
            [
              [
                "layers",
                "Native Engine",
                "Our own TypeScript engines calculate prayer times, Qibla and calendar dates.",
                "View service status",
                "/status",
              ],
              [
                "settings",
                "Clear Settings",
                "Calculation methods and Asr conventions remain explicit and selectable.",
                "Explore calculation methods",
                viewer("/v1/methods"),
              ],
              [
                "shield",
                "Respect for Practice",
                "Calculated dates are not local religious confirmations. Follow your local masjid where appropriate.",
                "Read data and practice notices",
                "/data-notices",
              ],
            ] as const
          ).map(([icon, title, copy, link, href]) => (
            <article className="lp-pillar" key={title}>
              <Icon name={icon} />
              <h3>{title}</h3>
              <p>{copy}</p>
              <Link href={href}>
                {link}
                <Icon name="arrow" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function JsonCode({ value }: { value: string }) {
  return (
    <code>
      {value
        .split(/("(?:[^"\\]|\\.)*"|\b(?:true|false|null)\b)/g)
        .map((piece, index) => (
          <span
            key={index}
            className={
              piece.startsWith('"')
                ? "lp-code-string"
                : /^(true|false|null)$/.test(piece)
                  ? "lp-code-literal"
                  : undefined
            }
          >
            {piece}
          </span>
        ))}
    </code>
  );
}

function Developers({ data }: { data: Dashboard | null }) {
  const [message, setMessage] = useState("");
  const body = data ? JSON.stringify(data.raw, null, 2) : "";
  const [endpoint, query] = (data?.path ?? "/v1/methods").split("?");
  return (
    <section
      className="lp-wrap lp-developers lp-section"
      id="developers"
      aria-labelledby="lp-developer-title"
    >
      <div>
        <p className="lp-eyebrow">Built for developers</p>
        <h2 id="lp-developer-title">Build with SalahAxis.</h2>
        <p>
          Integrate Islamic calculation services into your websites, mobile apps
          and digital experiences.
        </p>
        <div className="lp-developer-meta">
          <span>
            <Icon name="code" /> REST API
          </span>
          <span>
            <Icon name="layers" /> JSON responses
          </span>
          <span>
            <Icon name="settings" /> Configurable methods
          </span>
        </div>
        <ButtonLink href="/api-viewer" className="lp-gold">
          Open API Explorer
          <Icon name="arrow" />
        </ButtonLink>
      </div>
      <div className="lp-developer-console">
        <div className="lp-console-top">
          <span>
            <Icon name="code" /> Native API workspace
          </span>
          <span>{body ? "Calculated response" : "Awaiting calculation"}</span>
        </div>
        <div className="lp-code-panels">
          <div className="lp-code-window">
            <div className="lp-code-head">
              <span aria-hidden="true">01</span>
              <strong>Request</strong>
              <Button
                className="lp-copy"
                disabled={!data}
                onClick={() => {
                  void navigator.clipboard
                    .writeText("GET " + data?.path)
                    .then(() => setMessage("Request copied"))
                    .catch(() => setMessage("Copy unavailable"));
                }}
              >
                Copy request
              </Button>
            </div>
            <pre aria-label="API request" tabIndex={0}>
              <code>
                <span className="lp-code-literal">GET </span>
                {endpoint}
                {query?.split("&").map((parameter, index) => (
                  <span className="lp-request-parameter" key={parameter}>
                    {"\n  " + (index === 0 ? "?" : "&") + parameter}
                  </span>
                ))}
              </code>
            </pre>
          </div>
          <div className="lp-code-window">
            <div className="lp-code-head">
              <span aria-hidden="true">02</span>
              <strong>Response (JSON)</strong>
              <Button
                className="lp-copy"
                disabled={!body}
                onClick={() => {
                  void navigator.clipboard
                    .writeText(body)
                    .then(() => setMessage("Copied"))
                    .catch(() => setMessage("Copy unavailable"));
                }}
              >
                Copy
              </Button>
            </div>
            <pre aria-label="API response preview" tabIndex={0}>
              <JsonCode value={body || "Waiting for a native response…"} />
            </pre>
            <span className="lp-code-status" role="status">
              {message ||
                (body
                  ? "Actual native response · scroll to inspect"
                  : "No fabricated response")}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section
      id="faq"
      className="lp-wrap lp-section lp-faq"
      aria-labelledby="lp-faq-title"
    >
      <div className="lp-faq-intro">
        <p className="lp-eyebrow">Your questions, answered</p>
        <h2 id="lp-faq-title">Frequently Asked Questions</h2>
        <p>
          Clear answers to common questions about prayer times, Qibla and the
          Islamic calendar.
        </p>
        <a className="lp-faq-method" href="#about">
          Explore our methodology
          <Icon name="arrow" />
        </a>
      </div>
      <div className="lp-faq-list">
        {faq.map(({ q, a }, index) => (
          <details key={q} name="landing-faq" open={index === 0}>
            <summary>
              {q}
              <span aria-hidden="true" />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="lp-closing" aria-labelledby="lp-closing-title">
      <Image src="/landing/closing-landscape.webp" fill sizes="100vw" alt="" />
      <div className="lp-wrap">
        <h2 id="lp-closing-title">
          A clearer connection to your daily practice.
        </h2>
        <p>
          Explore the tools that help you understand Islamic time, find your
          direction and plan your day.
        </p>
        <div className="lp-actions">
          <ButtonLink href="#prayer-times" className="lp-gold">
            View Prayer Times
            <Icon name="arrow" />
          </ButtonLink>
          <ButtonLink href="#tools" className="lp-outline">
            Explore All Tools
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

function Footer({
  year,
  dark,
  toggleTheme,
  motion,
  toggleMotion,
}: {
  year: number;
  dark: boolean;
  toggleTheme: () => void;
  motion: boolean;
  toggleMotion: () => void;
}) {
  return (
    <footer className="lp-footer">
      <div className="lp-wrap">
        <div className="lp-footer-grid">
          <div className="lp-footer-brand">
            <BrandLockup dark />
            <strong>Faith. Time. Precision.</strong>
            <p>Independent Islamic technology for everyday life.</p>
          </div>
          <div>
            <h3>Islamic Tools</h3>
            <a href="#prayer-times">Prayer Times</a>
            <a href="#qibla">Qibla Finder</a>
            <a href="#calendar">Islamic Calendar</a>
            <a href="#converter">Hijri Converter</a>
            <a href="#solar">Solar Journey</a>
          </div>
          <div>
            <h3>Developers</h3>
            <Link href="/api-viewer">API Explorer</Link>
            <Link href="/status">Service Status</Link>
          </div>
          <div>
            <h3>About SalahAxis</h3>
            <a href="#about">About Us</a>
            <a href="#about">Calculation Methodology</a>
            <Link href="/data-notices">Data and Licensing Notices</Link>
            <Link href="/design-system">Design System</Link>
          </div>
          <div>
            <h3>Website Preferences</h3>
            <Button variant="ghost" aria-pressed={dark} onClick={toggleTheme}>
              <Icon name={dark ? "sun" : "moon"} />
              {dark ? "Light appearance" : "Dark appearance"}
            </Button>
            <Button
              variant="ghost"
              aria-pressed={motion}
              onClick={toggleMotion}
            >
              <Icon name="settings" />
              Motion {motion ? "on" : "off"}
            </Button>
          </div>
        </div>
        <div className="lp-footer-bottom">
          <span>© {year} SalahAxis. All rights reserved.</span>
          <span>
            Calculated guidance is not a substitute for local religious
            authority confirmation.
          </span>
        </div>
      </div>
    </footer>
  );
}

const StableHeader = memo(Header);
const StableTools = memo(Tools);
const StableMethodology = memo(Methodology);
const StableDevelopers = memo(Developers);
const StableFaq = memo(Faq);
const StableClosing = memo(Closing);
const StableFooter = memo(Footer);

export function Landing({ year }: { year: number }) {
  const systemDark = useSyncExternalStore(
    subscribeTheme,
    prefersDark,
    () => false,
  );
  const [theme, setTheme] = useState<boolean | null>(null);
  const dark = theme ?? systemDark;
  const [motion, setMotion] = useState(true);
  const [location, setLocation] = useState<Location>(initialLocation);
  const [method, setMethod] = useState("3");
  const [school, setSchool] = useState("0");
  const dashboard = usePrayerDashboard(location, method, school);
  const toggleTheme = useCallback(() => setTheme(!dark), [dark]);
  const toggleMotion = useCallback(() => setMotion((value) => !value), []);
  return (
    <div
      className="sa-shell lp-shell"
      data-theme={dark ? "dark" : "light"}
      data-motion={motion ? "on" : "off"}
    >
      <a className="lp-skip" href="#lp-title">
        Skip to content
      </a>
      <StableHeader dark={dark} toggleTheme={toggleTheme} />
      <main>
        <Hero />
        <PrayerPanel
          {...dashboard}
          location={location}
          setLocation={setLocation}
          method={method}
          setMethod={setMethod}
          school={school}
          setSchool={setSchool}
        />
        <Reveal>
          <StableTools data={dashboard.data} />
        </Reveal>
        <StableMethodology />
        <Reveal>
          <StableDevelopers data={dashboard.data} />
        </Reveal>
        <StableFaq />
        <StableClosing />
      </main>
      <StableFooter
        year={dashboard.now ? new Date(dashboard.now).getUTCFullYear() : year}
        dark={dark}
        toggleTheme={toggleTheme}
        motion={motion}
        toggleMotion={toggleMotion}
      />
    </div>
  );
}
