import { Icon } from "@/design/product-icons";
import { formatTime, type Snapshot } from "@/prayer-times/data";
import { labels } from "@/prayer-times/content";

export function SolarJourney({
  data,
  clock,
}: {
  data: Snapshot | null;
  clock: string;
}) {
  return (
    <section
      className="sa-page-section"
      id="journey"
      aria-labelledby="pt-journey-title"
    >
      <div className="pt-heading">
        <div>
          <p className="lp-eyebrow">The daily journey of Salah</p>
          <h2 id="pt-journey-title">
            From first light to the stillness of night.
          </h2>
          <p>
            Each prayer has its appointed place in the rhythm of your day.
          </p>
        </div>
      </div>
      <div className="pt-journey">
        <div className="pt-horizon" aria-hidden="true">
          <svg viewBox="0 0 1000 160" preserveAspectRatio="none">
            <path
              d="M0 140 Q250 150 500 25 Q750 150 1000 140"
              fill="none"
              stroke="#f5ca81"
              strokeWidth="2"
              strokeDasharray="5 7"
            />
            <path
              d="M0 128 L95 90 160 119 270 70 365 115 470 84 600 125 735 78 835 119 940 90 1000 121 V160 H0Z"
              fill="#203d4c"
              opacity=".65"
            />
            <path
              d="M0 148 L150 125 240 145 380 110 510 151 680 115 800 145 910 122 1000 144 V160 H0Z"
              fill="#102f3a"
            />
          </svg>
        </div>
        <div className="pt-journey-events">
          {labels.map((p) => (
            <div key={p.name}>
              <Icon name={p.icon} />
              <strong>{p.name}</strong>
              <span>
                {formatTime(
                  data?.row?.timings[p.name] ?? null,
                  clock,
                )}
              </span>
            </div>
          ))}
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
