import Image from "next/image";
import { Icon } from "@/design/product-icons";
import { formatTime, type Snapshot } from "@/prayer-times/data";
import { labels } from "@/prayer-times/content";
import { daylightDuration } from "../presentation";
import { AdditionalEvents } from "./additional-events";

export function SolarJourney({
  data,
  clock,
}: {
  data: Snapshot | null;
  clock: string;
}) {
  const duration = daylightDuration(data);
  const sunrise = data?.row?.timings.Sunrise ?? null;
  const sunset = data?.row?.timings.Sunset ?? null;
  const rise = sunrise ? sunrise.hour * 60 + sunrise.minute : null;
  const set = sunset ? sunset.hour * 60 + sunset.minute : null;
  const interval =
    duration !== null && rise !== null && set !== null && set > rise
      ? { start: rise, length: set - rise }
      : null;
  return (
    <section
      className="sa-page-section"
      id="journey"
      aria-labelledby="pt-journey-title"
    >
      <div className="pt-solar-panel">
        <div className="pt-solar-visual">
          <Image
            src="/landing/solar-art.webp"
            fill
            sizes="(max-width: 760px) 100vw, 1280px"
            alt=""
          />
          <div className="pt-solar-copy">
            <p className="lp-eyebrow">The rhythm of your day</p>
            <h2 id="pt-journey-title">
              The <em>Solar Journey</em>
            </h2>
            <p>From dawn to night, discover the rhythm of Salah.</p>
          </div>
          <div className="pt-solar-daylight">
            <Icon name="sun" />
            <span>Daylight duration</span>
            <strong>
              {duration === null
                ? "—"
                : Math.floor(duration / 60) +
                  "h " +
                  String(duration % 60).padStart(2, "0") +
                  "m"}
            </strong>
          </div>
        </div>
        <div className="pt-solar-body">
          <div className="pt-solar-boundaries">
            <div>
              <Icon name="sunrise" />
              <span>Sunrise</span>
              <time>{formatTime(sunrise, clock)}</time>
            </div>
            <div>
              <Icon name="sunset" />
              <span>Sunset</span>
              <time>{formatTime(sunset, clock)}</time>
            </div>
          </div>
          {interval ? (
            <div className="pt-solar-track">
              <svg
                viewBox="0 0 1440 24"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <rect width="1440" height="24" rx="8" fill="#173d48" />
                <rect
                  x={interval.start}
                  width={interval.length}
                  height="24"
                  fill="#efc477"
                />
              </svg>
              <div>
                <span>{clock === "24" ? "00:00" : "12 AM"}</span>
                <span>{clock === "24" ? "12:00" : "12 PM"}</span>
                <span>{clock === "24" ? "24:00" : "12 AM"}</span>
              </div>
              <small>Daylight on the local civil clock</small>
            </div>
          ) : (
            <p className="pt-solar-unavailable">
              Daylight interval {data ? "unavailable." : "is loading…"}
            </p>
          )}
          <ol
            className="pt-solar-prayers"
            aria-label="Daily obligatory prayers"
          >
            {labels
              .filter((p) => p.name !== "Sunrise")
              .map((p) => (
                <li key={p.name}>
                  <Icon name={p.icon} />
                  <strong>{p.name}</strong>
                  <time>
                    {formatTime(data?.row?.timings[p.name] ?? null, clock)}
                  </time>
                </li>
              ))}
          </ol>
        </div>
      </div>
      <p className="pt-note">
        The daylight strip uses local clock times, not solar elevation or
        elapsed hours on a clock-change day. Dhuhr is not a solar-noon
        measurement. Sunrise is a solar event, not an obligatory prayer.
      </p>
      <AdditionalEvents data={data} clock={clock} />
    </section>
  );
}
