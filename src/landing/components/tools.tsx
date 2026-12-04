import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/design/product-icons";
import { Section } from "@/design/layouts";
import { BearingInstrument, SolarJourney } from "@/design/product";
import {
  hijriLabel,
  iso,
  localTime,
  type Location,
} from "@/product/prayer-data";
import { type Dashboard } from "@/landing/data";
import { viewer } from "@/product/api-link";
import { Button } from "@/design/components";
import { calculateQibla } from "@/engines/qibla";
import { locationLabel } from "@/product/location-picker";
import { plannerHref, rememberPlannerDevice } from "@/product/planner-handoff";

export function Tools({
  data,
  location,
  method,
  school,
}: {
  data: Dashboard | null;
  location: Location;
  method: string;
  school: string;
}) {
  const direction = data ? calculateQibla(data.coordinates) : null;
  const detected = location.kind === "coordinates" && !location.city;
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
          Find the Qibla bearing, daylight hours and calculated Hijri date for
          your selected location.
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
          <details className="lp-qibla-details">
            <summary>Find Qibla Direction</summary>
            {direction?.status === "calculated" && bearing ? (
              <>
                <BearingInstrument bearing={direction.direction} />
                <p>
                  From{" "}
                  {detected
                    ? "your detected location"
                    : locationLabel(location)}
                  , turn clockwise from true north by the displayed angle to
                  face the Kaaba. The diagram shows a calculated bearing.
                </p>
                {detected ? (
                  <Button
                    variant="ghost"
                    onClick={() => window.location.assign(viewer(bearing))}
                  >
                    View Qibla JSON
                  </Button>
                ) : (
                  <Link href={viewer(bearing)}>View Qibla JSON</Link>
                )}
              </>
            ) : (
              <p>
                {data
                  ? "A bearing is unavailable at these coordinates."
                  : "The bearing is available once your local schedule loads."}{" "}
                <a href="#prayer-times">Go to location settings</a>
              </p>
            )}
          </details>
        </div>
      </article>
      <article className="lp-feature lp-solar" id="solar">
        <Image
          src="/landing/solar-art.webp"
          width={1536}
          height={1024}
          sizes="(max-width: 540px) calc(100vw - 34px), (max-width: 640px) 92vw, (max-width: 1391px) calc(38.33vw - 16px), 519px"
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
              daylightMinutes={duration}
              progress={null}
            />
          </details>
        </div>
      </article>
      <div className="lp-mini-tools">
        <Link
          className="lp-mini-tool"
          id="calendar"
          href={plannerHref(location, method, school, true)}
          onClick={() => rememberPlannerDevice(location)}
        >
          <Icon name="calendar" />
          <span>
            <strong>Hijri prayer timetable</strong>
            <span>Open the monthly timetable in the Hijri calendar.</span>
          </span>
          <Icon name="arrow" />
        </Link>
        <div className="lp-mini-tool lp-hijri-result" id="converter">
          <Icon name="convert" />
          <span>
            <strong>Hijri conversion</strong>
            <span>
              {data?.hijri
                ? hijriLabel(data.hijri)
                : "Local Hijri date unavailable"}
            </span>
            {data?.hijri && (
              <span>Calculated · no local authority confirmation.</span>
            )}
            {date && (
              <Link href={viewer("/v1/gToH/" + date + "?calendarMethod=UAQ")}>
                View conversion JSON
              </Link>
            )}
          </span>
        </div>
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
