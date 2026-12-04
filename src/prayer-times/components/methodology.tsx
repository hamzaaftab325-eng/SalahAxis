import { ButtonLink } from "@/design/components";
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
      <div className="pt-methodology sa-site-card">
        <Heading
          eyebrow="Independent by design"
          title="Independent by design."
          text="SalahAxis combines astronomical calculations, established Islamic prayer conventions and transparent settings without relying on an external prayer-times API."
        />
        <div className="pt-method-grid">
          {[
            {
              icon: "layers",
              title: "Native calculations",
              text: "Original TypeScript engines, without an external prayer times API.",
            },
            {
              icon: "compass",
              title: "Astronomical foundations",
              text: "Geographic coordinates, solar position, twilight and shadow lengths.",
            },
            {
              icon: "settings",
              title: "Transparent settings",
              text: "Select your convention and inspect the schedule that results.",
            },
            {
              icon: "shield",
              title: "Respect for tradition",
              text: "Established differences in practice are respected; follow trusted local guidance.",
            },
          ].map((p) => (
            <article key={p.title}>
              <Icon name={p.icon as IconName} />
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </article>
          ))}
        </div>
        <div className="pt-actions">
          <ButtonLink href="/status">Service status</ButtonLink>
          <ButtonLink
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
          </ButtonLink>
          <ButtonLink href="/data-notices">Data and source notices</ButtonLink>
        </div>
      </div>
    </section>
  );
}
