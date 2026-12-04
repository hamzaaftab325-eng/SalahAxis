import Link from "next/link";
import { Icon, type IconName } from "@/design/product-icons";
import { iso } from "@/product/prayer-data";
import { viewer } from "@/product/api-link";
import type { Settings, Snapshot } from "@/prayer-times/data";
import { Heading } from "./heading";

export function Tools({
  data,
  settings,
}: {
  data: Snapshot | null;
  settings: Settings;
}) {
  const tools: { name: string; icon: IconName; href: string; text: string }[] =
    [
      {
        name: "Qibla Finder",
        icon: "compass",
        href: data
          ? viewer(
              "/v1/qibla/" +
                data.coordinates.latitude +
                "/" +
                data.coordinates.longitude,
            )
          : "/#qibla",
        text: "Find the calculated direction of the Kaaba.",
      },
      {
        name: "Hijri prayer timetable",
        icon: "calendar",
        href: "#timetable",
        text: "Choose Hijri and Monthly to explore calculated dates.",
      },
      {
        name: "Hijri conversion (API preview)",
        icon: "convert",
        href: data
          ? viewer(
              "/v1/gToH/" +
                iso(data.date) +
                "?calendarMethod=" +
                settings.calendar +
                "&adjustment=" +
                settings.adjustment,
            )
          : "",
        text: "Inspect the calculated conversion of your local date in the API viewer.",
      },
      {
        name: "Solar Journey",
        icon: "sun",
        href: "#journey",
        text: "Explore the rhythm of the sun and your day.",
      },
    ];
  return (
    <section className="sa-page-section" id="tools">
      <Heading
        eyebrow="Connected Islamic tools"
        title="Explore more with SalahAxis"
        text="Explore more of SalahAxis’s Islamic calculation services."
      />
      <div className="pt-tools-grid">
        {tools
          .filter((t) => t.href)
          .map((t) => (
            <Link
              className="sa-site-card pt-card pt-tool"
              key={t.name}
              href={t.href}
            >
              <Icon name={t.icon} />
              <div>
                <h3>{t.name}</h3>
                <p>{t.text}</p>
              </div>
              <Icon name="arrow" />
            </Link>
          ))}
      </div>
    </section>
  );
}
