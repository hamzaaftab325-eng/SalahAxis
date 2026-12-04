import { Icon, type IconName } from "./icons";
import { formatCountdown } from "../product/countdown";

export type PrayerName = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

const prayers: readonly { name: PrayerName; icon: IconName }[] = [
  { name: "Fajr", icon: "sunrise" },
  { name: "Dhuhr", icon: "sun" },
  { name: "Asr", icon: "sun" },
  { name: "Maghrib", icon: "sunset" },
  { name: "Isha", icon: "moon" },
];

export function Countdown({
  prayer,
  remainingSeconds,
  intervalSeconds,
  variant = "circle",
  loading = false,
  circleCaption,
  circleLabel,
}: {
  prayer: PrayerName | null;
  remainingSeconds: number | null;
  intervalSeconds: number | null;
  variant?: "circle" | "compact" | "detailed";
  loading?: boolean;
  circleCaption?: string;
  circleLabel?: string;
}) {
  const ready =
    prayer !== null &&
    remainingSeconds !== null &&
    Number.isFinite(remainingSeconds) &&
    remainingSeconds >= 0;
  const progress =
    ready &&
    intervalSeconds !== null &&
    Number.isFinite(intervalSeconds) &&
    intervalSeconds > 0
      ? Math.max(0, Math.min(1, 1 - remainingSeconds / intervalSeconds))
      : 0;
  const label = ready ? prayer : loading ? "Loading…" : "Unavailable";
  const value = ready ? formatCountdown(remainingSeconds) : "—:—:—";
  const state = ready ? "ready" : loading ? "loading" : "unavailable";
  if (variant === "detailed") {
    return (
      <div
        className="sa-countdown-detailed pt-countdown-body"
        data-state={state}
      >
        <p className="sa-countdown-name pt-next-name">{label}</p>
        <time>{value}</time>
        <p className="pt-digits">Hours · Minutes · Seconds</p>
      </div>
    );
  }
  if (variant === "compact") {
    return (
      <div className="sa-countdown-compact" data-state={state}>
        <Icon name="clock" />
        <div>
          <span>Next prayer · {label}</span>
          <strong>{value}</strong>
        </div>
      </div>
    );
  }
  return (
    <div className="sa-countdown" data-state={state}>
      <svg viewBox="0 0 240 240" aria-hidden="true">
        <circle className="sa-ring-track" cx="120" cy="120" r="110" />
        <circle
          className="sa-ring-value"
          cx="120"
          cy="120"
          r="110"
          pathLength="100"
          strokeDasharray={progress * 100 + " 100"}
          transform="rotate(-90 120 120)"
        />
      </svg>
      <div className="sa-countdown-content">
        <Icon name="mosque" />
        <span>{circleLabel ?? "Next prayer"}</span>
        <strong>{label}</strong>
        <time>{value}</time>
        <small>
          {circleCaption ??
            (ready ? "Hours · minutes · seconds" : "Awaiting a calculation")}
        </small>
      </div>
    </div>
  );
}

export function PrayerTimetable({
  times,
  next = null,
}: {
  times: Partial<Record<PrayerName, string | null>>;
  next?: PrayerName | null;
}) {
  return (
    <table className="sa-prayer-table">
      <caption>Daily prayer timetable</caption>
      <thead>
        <tr>
          <th scope="col">Prayer</th>
          <th scope="col">Local time</th>
        </tr>
      </thead>
      <tbody>
        {prayers.map(({ name, icon }) => (
          <tr key={name} data-next={next === name}>
            <th scope="row">
              <Icon name={icon} /> {name}
              {next === name && <span className="sa-next-label">Next</span>}
            </th>
            <td>{times[name] ?? "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function BearingInstrument({ bearing }: { bearing: number | null }) {
  const valid = bearing !== null && Number.isFinite(bearing);
  const angle = valid ? ((bearing % 360) + 360) % 360 : 0;
  return (
    <div className="sa-bearing">
      <svg viewBox="0 0 240 240" aria-hidden="true">
        <circle cx="120" cy="120" r="108" className="sa-bearing-ring" />
        <circle cx="120" cy="120" r="79" className="sa-bearing-ring" />
        {Array.from({ length: 36 }, (_, index) => (
          <path
            key={index}
            d={index % 3 === 0 ? "M120 12v10" : "M120 12v5"}
            transform={"rotate(" + index * 10 + " 120 120)"}
            className="sa-bearing-tick"
          />
        ))}
        <g className="sa-bearing-label" textAnchor="middle">
          <text x="120" y="34">
            N
          </text>
          <text x="210" y="125">
            E
          </text>
          <text x="120" y="216">
            S
          </text>
          <text x="30" y="125">
            W
          </text>
        </g>
        {valid && (
          <g transform={"rotate(" + angle + " 120 120)"}>
            <path d="m120 53 13 67-13 12-13-12Z" className="sa-bearing-arrow" />
            <path d="m120 187 13-67-13 12-13-12Z" className="sa-bearing-tail" />
          </g>
        )}
        <circle cx="120" cy="120" r="5" className="sa-bearing-center" />
      </svg>
      <strong>{valid ? angle.toFixed(1) + "°" : "—"}</strong>
      <span>Clockwise from true north</span>
    </div>
  );
}

export function DateDisplay({
  day,
  month,
  year,
  caption,
}: {
  day: number | null;
  month: string | null;
  year: string | null;
  caption: string;
}) {
  return (
    <div className="sa-date-display">
      <div>
        <strong>{day ?? "—"}</strong>
        <span>
          {month ?? "Hijri date"} <small>{year ?? "Unavailable"}</small>
        </span>
      </div>
      <p>{caption}</p>
    </div>
  );
}

export function SolarJourney({
  sunrise,
  sunset,
  solarNoon,
  daylightMinutes,
  progress,
}: {
  sunrise: string | null;
  sunset: string | null;
  solarNoon?: string | null;
  daylightMinutes: number | null;
  progress: number | null;
}) {
  const minutes =
    daylightMinutes !== null &&
    Number.isFinite(daylightMinutes) &&
    daylightMinutes >= 0 &&
    daylightMinutes <= 1440
      ? Math.floor(daylightMinutes)
      : null;
  const position =
    progress !== null &&
    Number.isFinite(progress) &&
    progress >= 0 &&
    progress <= 1
      ? progress
      : null;
  return (
    <div className="sa-solar">
      <span className="sa-small">Daylight duration</span>
      <strong className="sa-solar-value">
        {minutes === null
          ? "—"
          : Math.floor(minutes / 60) +
            "h " +
            String(minutes % 60).padStart(2, "0") +
            "m"}
      </strong>
      <svg viewBox="0 0 320 100" aria-hidden="true">
        <path d="M12 86Q160 -58 308 86" className="sa-solar-arc" />
        <path d="M12 86H308" className="sa-solar-baseline" />
        {position !== null && (
          <circle
            cx={12 + 296 * position}
            cy={86 - 288 * position * (1 - position)}
            r="6"
            className="sa-solar-dot"
          />
        )}
      </svg>
      <div className="sa-solar-times">
        {[
          ["Sunrise", sunrise],
          ...(solarNoon === undefined ? [] : [["Solar noon", solarNoon]]),
          ["Sunset", sunset],
        ].map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{value ?? "—"}</strong>
          </div>
        ))}
      </div>
      <small className="sa-small">
        Schematic daylight arc; not measured solar altitude.
      </small>
    </div>
  );
}

export function MonthCalendar({
  year,
  month,
}: {
  year: number;
  month: number;
}) {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    year < 1801 ||
    year > 2099 ||
    month < 1 ||
    month > 12
  ) {
    return <p className="sa-small">Calendar month unavailable.</p>;
  }
  const start = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const label = new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
  return (
    <table className="sa-calendar-table">
      <caption>{label}</caption>
      <thead>
        <tr>
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <th scope="col" key={day}>
              {day}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: Math.ceil((start + count) / 7) }, (_, week) => (
          <tr key={week}>
            {Array.from({ length: 7 }, (_, index) => {
              const day = week * 7 + index - start + 1;
              return <td key={index}>{day >= 1 && day <= count ? day : ""}</td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function CodePanel({
  path,
  value,
  label,
}: {
  path: string;
  value: string;
  label: string;
}) {
  return (
    <div className="sa-code-panel">
      <div>
        <strong>GET</strong>
        <code>{path}</code>
      </div>
      <pre className="sa-code" aria-label={label}>
        <code>{value}</code>
      </pre>
    </div>
  );
}
