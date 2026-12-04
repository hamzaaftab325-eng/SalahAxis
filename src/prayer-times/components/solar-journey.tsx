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
              <svg viewBox="0 0 600 160" preserveAspectRatio="none">
                <defs>
                  <radialGradient id="pt-sun-halo">
                    <stop offset="0%" stopColor="#ffe9b4" stopOpacity=".8" />
                    <stop offset="100%" stopColor="#f5ca81" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <path
                  d="M0 133 75 107 120 123 205 92 260 116 325 90 400 122 480 102 600 139V160H0Z"
                  fill="#143e39"
                  opacity=".64"
                />
                <path
                  d="M0 145 85 128 160 143 235 120 310 145 420 119 510 143 600 132V160H0Z"
                  fill="#062b25"
                />
                <path
                  d="M50 138 Q300 -62 550 138"
                  fill="none"
                  stroke="#f5ca81"
                  strokeWidth="1.5"
                  strokeDasharray="3 4"
                />
                <circle cx="300" cy="38" r="37" fill="url(#pt-sun-halo)" />
                <circle cx="300" cy="38" r="9" fill="#ffe0a0" />
                <g stroke="#f5ca81" strokeWidth="1" opacity=".8">
                  <path d="M50 138V151 M150 74V151 M250 42V151 M350 42V151 M450 74V151 M550 138V151" />
                </g>
                <g fill="#f5ca81">
                  {[50, 150, 250, 350, 450, 550].map((x) => (
                    <circle key={x} cx={x} cy="151" r="3" />
                  ))}
                </g>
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
      <AdditionalEvents data={data} clock={clock} />
    </section>
  );
}
