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
            <p className="pt-journey-label">Calculated events · local time</p>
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
        Times are calculated for your selected location and conventions. Sunrise
        is a solar event, not an obligatory prayer.
      </p>
      <AdditionalEvents data={data} clock={clock} />
    </section>
  );
}
