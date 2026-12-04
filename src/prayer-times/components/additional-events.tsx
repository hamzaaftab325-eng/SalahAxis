import { Icon } from "@/design/product-icons";
import { formatTime, type Snapshot } from "@/prayer-times/data";
import { extras } from "@/prayer-times/content";

export function AdditionalEvents({
  data,
  clock,
}: {
  data: Snapshot | null;
  clock: string;
}) {
  return (
    <details className="pt-additional" id="additional">
      <summary>
        <span>Additional time markers</span>
        <Icon name="chevron" />
      </summary>
      <div className="pt-extra-grid">
        {extras
          .filter((item) => item.name !== "Sunrise" && item.name !== "Sunset")
          .map((item) => (
            <article key={item.name}>
              <Icon name={item.icon} />
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
              <strong>
                {formatTime(data?.row?.timings[item.name] ?? null, clock)}
              </strong>
            </article>
          ))}
      </div>
    </details>
  );
}
