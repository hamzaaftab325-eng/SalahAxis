import { ButtonLink } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { Section } from "@/design/layouts";
import { viewer } from "@/product/api-link";

export function Developers() {
  return (
    <Section
      density="compact"
      className="sa-container lp-developers"
      id="developers"
      aria-labelledby="lp-developer-title"
    >
      <div>
        <p className="lp-eyebrow">Built for developers</p>
        <h2 id="lp-developer-title">Build with SalahAxis.</h2>
        <p>Bring prayer times, Qibla and Islamic dates to your applications.</p>
        <ButtonLink href={viewer("/v1/methods")} className="lp-gold">
          Open API Explorer <Icon name="arrow" />
        </ButtonLink>
      </div>
      <div
        className="lp-developer-console"
        role="group"
        aria-label="API request"
      >
        <code>
          <span className="lp-code-literal">GET</span> /v1/methods
        </code>
        <p>Explore available calculation methods.</p>
      </div>
    </Section>
  );
}
