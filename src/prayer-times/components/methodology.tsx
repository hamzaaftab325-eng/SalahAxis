import Link from "next/link";
import { Icon, type IconName } from "@/design/product-icons";
import { iso } from "@/product/prayer-data";
import { viewer } from "@/product/api-link";
import { parameters, type Settings, type Snapshot } from "@/prayer-times/data";
import { Heading } from "./heading";

export function Methodology({
  data,
  settings,
}: {
  data: Snapshot | null;
  settings: Settings;
}) {
  return (
    <section className="sa-page-section" id="methodology">
      <div className="pt-methodology">
        <Heading
          eyebrow="Our methodology"
          title="Independent by design."
          text="Built on astronomy. Guided by Islamic tradition."
        />
        <div className="pt-method-grid">
          {[
            {
              icon: "layers",
              title: "Native calculations",
              text: "Independent native engine.",
            },
            {
              icon: "compass",
              title: "Astronomy",
              text: "Solar position, twilight and shadows.",
            },
            {
              icon: "settings",
              title: "Your preferences",
              text: "Choose your calculation convention.",
            },
            {
              icon: "shield",
              title: "Islamic tradition",
              text: "Follow trusted local religious guidance.",
            },
          ].map((p) => (
            <article key={p.title}>
              <Icon name={p.icon as IconName} />
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </article>
          ))}
        </div>
        <details className="pt-method-disclosure">
          <summary>
            Explore our methodology <Icon name="chevron" />
          </summary>
          <p>
            Original TypeScript engines calculate times using geographic
            coordinates and established conventions, without an external prayer
            times API. Differences in local practice are respected.
          </p>
          <div className="pt-method-links">
            <Link href="/status">
              Service status <Icon name="arrow" />
            </Link>
            <Link
              href={
                data
                  ? viewer(
                      "/v1/timings/" +
                        iso(data.date) +
                        "?" +
                        parameters(
                          { kind: "coordinates", ...data.coordinates },
                          settings,
                        ),
                    )
                  : "/api-viewer"
              }
            >
              Inspect native API <Icon name="arrow" />
            </Link>
            <Link href="/data-notices">
              Data and source notices <Icon name="arrow" />
            </Link>
          </div>
        </details>

      </div>
    </section>
  );
}
