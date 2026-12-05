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
          : "/#converter",
        text: "Inspect the calculated conversion of your local date in the API viewer.",
      },
      {
        name: "Hijri prayer timetable",
        icon: "calendar",
        href: "/#calendar",
        text: "Plan your prayers using the calculated Islamic calendar.",
      },
      {
        name: "Developer API",
        icon: "code",
        href: "/api-viewer",
        text: "Explore native Islamic calculation endpoints and JSON responses.",
      },
    ];
  return (
    <section className="sa-page-section" id="tools">
      <Heading
        eyebrow="Connected Islamic tools"
        title="Explore more with SalahAxis"
        text="Explore connected tools for prayer planning, direction, Islamic dates and developers."
      />
      <div className="pt-tools-grid">
        {tools
          .filter((t) => t.href)
          .map((t) => (
            <Link className="pt-tool" key={t.name} href={t.href}>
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
