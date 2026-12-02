import { Icon, type IconName } from "./icons";

export type PrayerName = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

const prayers: readonly { name: PrayerName; icon: IconName }[] = [
  { name: "Fajr", icon: "sunrise" },
  { name: "Dhuhr", icon: "sun" },
  { name: "Asr", icon: "sun" },
  { name: "Maghrib", icon: "sunset" },
  { name: "Isha", icon: "moon" },
];

function duration(seconds: number) {
  const value = Math.max(0, Math.floor(seconds));
  return [Math.floor(value / 3600), Math.floor(value / 60) % 60, value % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export function Countdown({
  prayer,
  remainingSeconds,
  intervalSeconds,
}: {
  prayer: PrayerName | null;
  remainingSeconds: number | null;
  intervalSeconds: number | null;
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
  return (
    <div className="sa-countdown" data-state={ready ? "ready" : "unavailable"}>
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
        <span>Next prayer</span>
        <strong>{ready ? prayer : "Unavailable"}</strong>
        <time>{ready ? duration(remainingSeconds) : "—:—:—"}</time>
        <small>
          {ready ? "Hours · minutes · seconds" : "Awaiting a calculation"}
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
