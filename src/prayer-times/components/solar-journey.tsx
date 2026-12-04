import Image from "next/image";
import { Icon } from "@/design/product-icons";
import { formatTime, type Snapshot } from "@/prayer-times/data";
import { labels } from "@/prayer-times/content";
import { daylightDuration } from "../presentation";

export function SolarJourney({
  data,
  clock,
}: {
  data: Snapshot | null;
  clock: string;
}) {
  const duration = daylightDuration(data);
  return (
    <section
      className="sa-page-section"
      id="journey"
      aria-labelledby="pt-journey-title"
    >
      <div className="pt-journey">
        <Image
          className="pt-journey-art"
          src="/landing/solar-art.webp"
          fill
          sizes="(max-width: 760px) 100vw, 1280px"
          alt=""
        />
        <div className="pt-journey-layout">
          <div className="pt-journey-copy">
            <p className="lp-eyebrow">The rhythm of your day</p>
            <h2 id="pt-journey-title">
              The <em>Solar Journey</em>
            </h2>
            <p>
              From the first light of dawn to the stillness of night, explore
              the calculated times of Salah.
            </p>
            <div className="pt-daylight">
              <div>
                <Icon name="sun" />
                <small>Daylight duration</small>
                <strong>
                  {duration === null
                    ? "—"
                    : Math.floor(duration / 60) +
                      "h " +
                      String(duration % 60).padStart(2, "0") +
                      "m"}
                </strong>
              </div>
              <div>
                <Icon name="sunrise" />
                <small>Sunrise</small>
                <strong>
                  {formatTime(data?.row?.timings.Sunrise ?? null, clock)}
                </strong>
              </div>
              <div>
                <Icon name="sunset" />
                <small>Sunset</small>
                <strong>
                  {formatTime(data?.row?.timings.Sunset ?? null, clock)}
                </strong>
              </div>
            </div>
          </div>
          <div>
            <div className="pt-horizon" aria-hidden="true">
              <svg viewBox="0 0 1000 160" preserveAspectRatio="none">
                <path
                  d="M24 140 Q500 -95 976 140"
                  fill="none"
                  stroke="#f5ca81"
                  strokeWidth="2"
                  strokeDasharray="5 7"
                />
                <circle cx="500" cy="23" r="14" fill="#f5ca81" />
              </svg>
            </div>
            <div className="pt-journey-events">
              {labels.map((p) => (
                <div key={p.name}>
                  <Icon name={p.icon} />
                  <strong>{p.name}</strong>
                  <span>
                    {formatTime(data?.row?.timings[p.name] ?? null, clock)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="pt-note">
        Illustrative day-to-night graphic; the displayed times are native
        calculated events, not plotted solar elevation. Dhuhr is not a
        solar-noon measurement.
      </p>
    </section>
  );
}
