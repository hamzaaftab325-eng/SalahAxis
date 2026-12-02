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

function Search({ closeNav }: { closeNav: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [query, setQuery] = useState("");
  const id = useId();
  return (
    <>
      <Button
        ref={trigger}
        variant="ghost"
        className="lp-icon-button"
        aria-label="Search SalahAxis"
        onClick={() => {
          closeNav();
          dialog.current?.showModal();
        }}
      >
        <Icon name="search" />
      </Button>
      <dialog
        ref={dialog}
        className="lp-search"
        aria-labelledby={id}
        onClose={() => trigger.current?.focus()}
      >
        <div className="lp-search-heading">
          <h2 id={id}>Search SalahAxis</h2>
          <Button
            variant="ghost"
            className="lp-icon-button"
            aria-label="Close search"
            onClick={() => dialog.current?.close()}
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
          {resources
            .filter((item) =>
              item.label.toLowerCase().includes(query.trim().toLowerCase()),
            )
            .map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => dialog.current?.close()}
              >
                {item.label}
                <Icon name="arrow" />
              </Link>
            ))}
          {!resources.some((item) =>
            item.label.toLowerCase().includes(query.trim().toLowerCase()),
          ) && <p>No matching resources.</p>}
        </div>
      </dialog>
    </>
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
          <Search closeNav={() => setOpen(false)} />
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
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? "close" : "menu"} />
          </Button>
        </div>
        <ButtonLink href="#prayer-times" className="lp-gold lp-mobile-cta">
          View Prayer Times
          <Icon name="arrow" />
        </ButtonLink>
      </div>
    </header>
  );
}

function Hero({ data, now }: { data: Dashboard | null; now: number }) {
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
        <div className="lp-hero-instrument">
          <Countdown
            prayer={data?.next?.prayer ?? null}
            remainingSeconds={remainingSeconds(data, now)}
            intervalSeconds={intervalSeconds(data, now)}
          />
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
  const [city, setCity] = useState("Islamabad");
  const [country, setCountry] = useState("PK");
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const picker = useRef<HTMLDetailsElement>(null);
  const label =
    location.kind === "city"
      ? location.city +
        ", " +
        (location.country === "PK" ? "Pakistan" : location.country)
      : "Current coordinates";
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
        <details ref={picker} className="lp-location">
          <summary aria-label={"Change location: " + label}>
            <Icon name="location" />
            <span>{label}</span>
            <Icon name="chevron" />
          </summary>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setLocationError("");
              setLocation({
                kind: "city",
                city: city.trim(),
                country: country.toUpperCase(),
              });
              if (picker.current) picker.current.open = false;
            }}
          >
            <label htmlFor="lp-city">City</label>
            <TextInput
              id="lp-city"
              required
              maxLength={200}
              value={city}
              onChange={(event) => setCity(event.target.value)}
            />
            <label htmlFor="lp-country">Country code</label>
            <TextInput
              id="lp-country"
              required
              pattern="[A-Za-z]{2}"
              maxLength={2}
              value={country}
              onChange={(event) => setCountry(event.target.value)}
            />
            <Button type="submit" className="lp-gold">
              Calculate
            </Button>
          </form>
        </details>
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
          const past = !!event && now > 0 && event.epochMs < now;
          const state = next
            ? "next"
            : past
              ? "past"
              : event
                ? "upcoming"
                : "unavailable";
          return (
            <article key={name} className="lp-prayer-tile" data-state={state}>
              <Icon name={icon} />
              {next && <span className="lp-next">Next</span>}
              <h3>{name}</h3>
              <strong
                className={!data && !error ? "lp-skeleton-time" : undefined}
              >
                {localTime(event)}
              </strong>
              <span className="lp-prayer-status">
                {next && now && data?.next
                  ? "in " + countdown(data.next.event.epochMs - now)
                  : past
                    ? "Completed"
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
            Prayer times are calculated using your selected location, timezone
            and calculation method. Follow your local masjid’s timetable when
            appropriate.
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
        <h2 id="lp-tools-title">
          Time, direction
          <br />
          and daily practice.
        </h2>
        <p>
          A collection of practical tools to help you stay connected with your
          prayers, Qibla, dates and Islamic knowledge.
        </p>
      </div>
      <article className="lp-feature lp-compass" id="qibla">
        <Image
          src="/landing/qibla-art.svg"
          width={640}
          height={400}
          alt=""
          unoptimized
        />
        <div className="lp-feature-copy">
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
          src="/landing/solar-art.svg"
          width={640}
          height={400}
          alt=""
          unoptimized
        />
        <div className="lp-feature-copy">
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
        <div className="lp-trust-art">
          <Image
            src="/landing/trust-art.svg"
            fill
            sizes="(max-width: 800px) 100vw, 25vw"
            alt=""
            unoptimized
          />
        </div>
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
        {(
          [
            [
              "layers",
              "Native Engine",
              "Independent prayer, astronomy and calendar calculations.",
              "/status",
            ],
            [
              "settings",
              "Clear Settings",
              "Understand the methods and conventions you use.",
              viewer("/v1/methods"),
            ],
            [
              "shield",
              "Respect for Practice",
              "Calculated results with transparency and respect for diverse practices.",
              "/data-notices",
            ],
          ] as const
        ).map(([icon, title, copy, href]) => (
          <div className="lp-pillar" key={title}>
            <Icon name={icon} />
            <h3>{title}</h3>
            <p>{copy}</p>
            <Link href={href}>
              Learn more
              <Icon name="arrow" />
            </Link>
          </div>
        ))}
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
        <ButtonLink href="/api-viewer" className="lp-outline">
          Open API Explorer
          <Icon name="arrow" />
        </ButtonLink>
      </div>
      <div className="lp-code-panels">
        <div className="lp-code-window">
          <div className="lp-code-head">
            <span>● ● ●</span>
            <strong>Request</strong>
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
            <span>● ● ●</span>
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
    </section>
  );
}

function Faq() {
  return (
    <section
      className="lp-wrap lp-faq lp-section"
      id="faq"
      aria-labelledby="lp-faq-title"
    >
      <div>
        <p className="lp-eyebrow">Your questions, answered</p>
        <h2 id="lp-faq-title">
          Frequently
          <br />
          Asked Questions
        </h2>
        <p>
          Clear answers to common questions about prayer times, calculations,
          Qibla and the Islamic calendar.
        </p>
      </div>
      <div className="lp-faq-list">
        {faq.map((item, index) => (
          <details key={item.q} name="lp-faq" open={index === 0}>
            <summary>
              {item.q}
              <span aria-hidden="true" />
            </summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="lp-closing" aria-labelledby="lp-closing-title">
      <Image
        src="/landing/closing-landscape.svg"
        fill
        sizes="100vw"
        alt=""
        unoptimized
      />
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
          <div className="lp-footer-art">
            <Image
              src="/landing/footer-arch.svg"
              fill
              sizes="180px"
              alt=""
              unoptimized
            />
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
        <Hero data={dashboard.data} now={dashboard.now} />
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
