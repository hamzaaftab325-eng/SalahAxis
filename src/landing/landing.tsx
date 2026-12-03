"use client";

import Image from "next/image";
import Link from "next/link";
import { memo, useCallback, useId, useRef, useState } from "react";
import { Button, ButtonLink, Select, TextInput } from "@/design/components";
import { Icon, type IconName } from "@/design/product-icons";
import { LocationPicker } from "@/product/location-picker";
import {
  FaqList,
  ProductShell,
  SiteHeader,
  SiteFooter,
} from "@/design/site-shell";
import { useSiteTheme } from "@/design/site-theme";
import {
  homeNavigation,
  homeResources as resources,
} from "@/design/site-navigation";
import { Feedback, SectionHeading } from "@/design/site-primitives";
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

function HomeHeader({
  dark,
  toggleTheme,
}: {
  dark: boolean;
  toggleTheme: () => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const searchTrigger = useRef<HTMLButtonElement>(null);
  function closeSearch() {
    setSearchOpen(false);
    searchTrigger.current?.focus({ preventScroll: true });
  }
  return (
    <SiteHeader
      id="top"
      activePath="/"
      navigation={homeNavigation}
      dark={dark}
      toggleTheme={toggleTheme}
      description="Independent Islamic Technology"
      onMenuOpen={() => setSearchOpen(false)}
      actions={(closeMenu) => (
        <>
          <Button
            ref={searchTrigger}
            variant="ghost"
            className="lp-icon-button"
            aria-label="Search SalahAxis"
            aria-expanded={searchOpen}
            aria-controls={searchOpen ? "lp-search-panel" : undefined}
            onClick={() => {
              closeMenu();
              setSearchOpen((value) => !value);
            }}
          >
            <Icon name="search" />
          </Button>
          <ButtonLink href="#tools" className="lp-outline sa-site-home-explore">
            Explore Tools
          </ButtonLink>
          <ButtonLink href="#prayer-times" className="lp-gold sa-site-home-cta">
            View Prayer Times <Icon name="arrow" />
          </ButtonLink>
        </>
      )}
      mobileAction={
        <ButtonLink href="#prayer-times" className="lp-gold">
          View Prayer Times <Icon name="arrow" />
        </ButtonLink>
      }
      below={searchOpen ? <Search closeSearch={closeSearch} /> : null}
    />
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
          <h1 id="lp-title" tabIndex={-1}>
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
          href="/prayer-times#timetable"
        >
          <Icon name="calendar" />
          <span>
            <strong>Hijri prayer timetable</strong>
            <span>Choose Hijri and Monthly to explore calculated dates.</span>
          </span>
          <Icon name="arrow" />
        </Link>
        {date && (
          <Link
            className="lp-mini-tool"
            id="converter"
            href={viewer("/v1/gToH/" + date)}
          >
            <Icon name="convert" />
            <span>
              <strong>Hijri conversion (API preview)</strong>
              <span>Inspect the calculated conversion of your local date.</span>
            </span>
            <Icon name="arrow" />
          </Link>
        )}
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
      <SectionHeading
        className="lp-faq-intro"
        id="lp-faq-title"
        eyebrow="Your questions, answered"
        title="Frequently Asked Questions"
        description="Clear answers to common questions about prayer times, Qibla and the Islamic calendar."
        action={
          <a className="lp-faq-method" href="#about">
            Explore our methodology <Icon name="arrow" />
          </a>
        }
      />
      <FaqList className="lp-faq-list" items={faq} />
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

const StableHeader = memo(HomeHeader);
const StableTools = memo(Tools);
const StableMethodology = memo(Methodology);
const StableDevelopers = memo(Developers);
const StableFaq = memo(Faq);
const StableClosing = memo(Closing);

export function Landing({ year }: { year: number }) {
  const { dark, toggleTheme, followSystem } = useSiteTheme();
  const [motion, setMotion] = useState(true);
  const [location, setLocation] = useState<Location>(initialLocation);
  const [method, setMethod] = useState("3");
  const [school, setSchool] = useState("0");
  const dashboard = usePrayerDashboard(location, method, school);
  const toggleMotion = useCallback(() => setMotion((value) => !value), []);
  return (
    <ProductShell
      className="lp-shell"
      dark={dark}
      motion={motion}
      skipTo="#lp-title"
      header={<StableHeader dark={dark} toggleTheme={toggleTheme} />}
      footer={
        <SiteFooter
          year={dashboard.now ? new Date(dashboard.now).getUTCFullYear() : year}
          preferences={
            <>
              <Button variant="ghost" aria-pressed={dark} onClick={toggleTheme}>
                <Icon name={dark ? "sun" : "moon"} />
                {dark ? "Light appearance" : "Dark appearance"}
              </Button>
              <Button variant="ghost" onClick={followSystem}>
                Use system appearance
              </Button>
              <Button
                variant="ghost"
                aria-pressed={motion}
                onClick={toggleMotion}
              >
                <Icon name="settings" /> Motion {motion ? "on" : "off"}
              </Button>
            </>
          }
        />
      }
    >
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
    </ProductShell>
  );
}
