import { Icon } from "@/design/product-icons";
import { Section } from "@/design/layouts";
import { formatTime, type Settings, type Snapshot } from "@/prayer-times/data";
import { extras } from "@/prayer-times/content";
import { Heading } from "./heading";

export function AdditionalEvents({
  data,
  settings,
}: {
  data: Snapshot | null;
  settings: Settings;
}) {
  return (
    <Section id="additional">
      <Heading
        eyebrow="Understanding Islamic time"
        title="Beyond the five daily prayers"
        text="Explore additional calculated events and the divisions of the night."
      />
      <div className="pt-extra-grid">
        {extras.map((p) => (
          <article className="sa-site-card pt-card" key={p.name}>
            <Icon name={p.icon} />
            <div>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
            <strong>
              {formatTime(
                data?.row?.timings[p.name] ?? null,
                settings.clock,
              )}
            </strong>
          </article>
        ))}
      </div>
    </Section>
  );
}
