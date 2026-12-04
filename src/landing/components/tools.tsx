import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/design/product-icons";
import { Section } from "@/design/layouts";
import { SolarJourney } from "@/design/product";
import { iso, localTime } from "@/product/prayer-data";
import { type Dashboard } from "@/landing/data";
import { viewer } from "@/product/api-link";

export function Tools({ data }: { data: Dashboard | null }) {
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
    <Section
      density="compact"
      className="sa-container lp-tools"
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
          sizes="(max-width: 640px) 100vw, (max-width: 1440px) 57vw, 720px"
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
        <Link
          className="lp-mini-tool"
          id="converter"
          href={date ? viewer("/v1/gToH/" + date) : "#prayer-times"}
        >
          <Icon name="convert" />
          <span>
            <strong>Hijri conversion</strong>
            <span>
              {date
                ? "Inspect the calculated conversion of your local date."
                : "Choose your location to convert your local date."}
            </span>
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
    </Section>
  );
}
