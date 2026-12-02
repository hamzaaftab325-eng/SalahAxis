import Link from "next/link";
import { calculateQibla } from "@/engines/qibla";
import {
  iso,
  localTime,
  months,
  queryFor,
  record,
  type Dashboard,
  type Location,
} from "./data";
import { Icon } from "./icons";

type Props = {
  daily: Dashboard | null;
  location: Location;
  method: string;
  school: string;
};

function CompassInstrument({ bearing }: { bearing: number | null }) {
  return (
    <svg
      className="home-compass-instrument"
      viewBox="0 0 320 320"
      aria-hidden="true"
    >
      <circle cx="160" cy="160" r="150" fill="none" stroke="#78998a" />
      <circle
        cx="160"
        cy="160"
        r="124"
        fill="none"
        stroke="#78998a"
        strokeDasharray="2 6"
      />
      <circle cx="160" cy="160" r="98" fill="none" stroke="#426c5c" />
      <path d="M160 62v196M62 160h196" stroke="#426c5c" />
      {Array.from({ length: 48 }, (_, i) => (
        <path
          key={i}
          d={i % 4 === 0 ? "M160 12v13" : "M160 12v6"}
          transform={"rotate(" + i * 7.5 + " 160 160)"}
          stroke={i % 4 === 0 ? "#e7c88d" : "#78998a"}
        />
      ))}
      <g
        fill="#e5eee6"
        textAnchor="middle"
        fontSize="15"
        fontFamily="system-ui, sans-serif"
      >
        <text x="160" y="51">
          N
        </text>
        <text x="275" y="165">
          E
        </text>
        <text x="160" y="280">
          S
        </text>
        <text x="45" y="165">
          W
        </text>
      </g>
      {bearing !== null && (
        <g transform={"rotate(" + bearing + " 160 160)"}>
          <path d="M160 72 179 160 160 182 141 160Z" fill="#e7c88d" />
          <path d="M160 182 179 160 160 240 141 160Z" fill="#678f7b" />
          <path d="M160 72v110" stroke="#f9e7bb" />
        </g>
      )}
      <circle cx="160" cy="160" r="8" fill="#0b352c" stroke="#e7c88d" />
    </svg>
  );
}

export function FeatureGrid({ daily, location, method, school }: Props) {
  const coords = daily?.coordinates;
  const qibla =
    coords &&
    Math.abs(coords.latitude) <= 90 &&
    Math.abs(coords.longitude) <= 180
      ? calculateQibla(coords)
      : null;
  const bearing = qibla?.status === "calculated" ? qibla.direction : null;
  const bearingPath = coords
    ? "/v1/qibla/" + coords.latitude + "/" + coords.longitude
    : null;
  const sunrise = daily?.timings.Sunrise;
  const sunset = daily?.timings.Sunset;
  const daylight =
    sunrise && sunset && sunset.epochMs > sunrise.epochMs
      ? Math.floor((sunset.epochMs - sunrise.epochMs) / 60000)
      : null;
  const calendarPath = daily
    ? "/v1/calendar" +
      (location.kind === "city" ? "ByCity" : "") +
      "/" +
      daily.date.year +
      "/" +
      daily.date.month +
      "?" +
      queryFor(location, method, school)
    : null;
  const hijri = daily?.hijri;
  const gregorian = daily
    ? new Intl.DateTimeFormat("en", {
        dateStyle: "full",
        timeZone: "UTC",
      }).format(
        new Date(
          Date.UTC(daily.date.year, daily.date.month - 1, daily.date.day),
        ),
      )
    : "Local date unavailable";
  const preview = daily
    ? JSON.stringify(
        {
          status: record(daily.raw).status,
          date: iso(daily.date),
          timings: { Fajr: localTime(daily.timings.Fajr) },
        },
        null,
        2,
      )
    : "Waiting for calculation…";
  return (
    <div className="home-wrap home-product-grid" data-home-reveal>
      <section
        className="home-product-tile home-product-qibla"
        id="qibla"
        aria-labelledby="qibla-heading"
      >
        <div className="home-product-heading">
          <p className="home-product-label">
            <Icon name="compass" /> Direction
          </p>
          <h2 id="qibla-heading">Qibla Finder</h2>
          <p>Find the direction to the Kaaba from your selected location.</p>
        </div>
        <div className="home-bearing-display">
          <CompassInstrument bearing={bearing} />
          <div className="home-bearing-readout">
            <span>Calculated bearing</span>
            <strong className="home-bearing-value">
              {bearing === null ? "—" : bearing.toFixed(1) + "°"}
            </strong>
            <small>Clockwise from true north · not a device compass</small>
          </div>
        </div>
        <Link
          className="home-button home-gold"
          href={
            bearingPath
              ? "/api-viewer?request=" + encodeURIComponent(bearingPath)
              : "/design-system#qibla-preview"
          }
        >
          Open Qibla <Icon name="arrow" />
        </Link>
      </section>
      <section
        className="home-product-tile home-product-solar"
        aria-labelledby="solar-heading"
      >
        <div className="home-product-heading">
          <p className="home-product-label">
            <Icon name="sun" /> Daylight
          </p>
          <h2 id="solar-heading">The Solar Journey</h2>
        </div>
        <div className="home-solar-stat">
          <strong className="home-daylight-value">
            {daylight === null
              ? "—"
              : Math.floor(daylight / 60) +
                "h " +
                String(daylight % 60).padStart(2, "0") +
                "m"}
          </strong>
          <span>Daylight duration</span>
        </div>
        <div className="home-daylight-range">
          <div>
            <Icon name="sunrise" />
            <span>Sunrise</span>
            <strong>{localTime(sunrise ?? null)}</strong>
          </div>
          <div>
            <Icon name="sunset" />
            <span>Sunset</span>
            <strong>{localTime(sunset ?? null)}</strong>
          </div>
        </div>
        <a href="#prayer-times" className="home-product-link">
          View today <Icon name="arrow" />
        </a>
      </section>
      <section
        className="home-product-tile home-product-calendar"
        id="calendar"
        aria-labelledby="calendar-heading"
      >
        <div className="home-product-heading">
          <p className="home-product-label">
            <Icon name="calendar" /> Time &amp; dates
          </p>
          <h2 id="calendar-heading">Islamic Calendar</h2>
        </div>
        <div className="home-date-display">
          <strong>{hijri ? hijri.day : "—"}</strong>
          <div>
            <span>{hijri ? months[hijri.month - 1] : "Hijri date"}</span>
            <small>{hijri ? hijri.year + " AH" : "Unavailable"}</small>
          </div>
        </div>
        <p className="home-date-caption">{gregorian} · Calculated Hijri date</p>
        <Link
          className="home-product-link"
          href={
            calendarPath
              ? "/api-viewer?request=" + encodeURIComponent(calendarPath)
              : "/design-system#calendar-preview"
          }
        >
          Open calendar <Icon name="arrow" />
        </Link>
      </section>
      <section
        className="home-product-tile home-product-api"
        id="developers"
        aria-labelledby="developer-heading"
      >
        <div className="home-product-heading">
          <p className="home-product-label">
            <Icon name="code" /> For developers
          </p>
          <h2 id="developer-heading">Build with SalahAxis.</h2>
          <p>Use our native prayer, calendar and direction API.</p>
          <Link className="home-button home-outline" href="/api-viewer">
            Explore Documentation <Icon name="arrow" />
          </Link>
          <Link className="home-status-link" href="/status">
            View API health
          </Link>
        </div>
        <div className="home-api-excerpt">
          <div className="home-api-excerpt-header">
            <span>GET</span>
            <code>{daily ? daily.path.split("?")[0] : "/v1/timings"}</code>
          </div>
          <pre>
            <code>{preview}</code>
          </pre>
          <small>Live values · formatted excerpt, not the full response</small>
        </div>
      </section>
    </div>
  );
}
