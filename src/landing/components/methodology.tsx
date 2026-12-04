import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/design/product-icons";
import { Container, Section } from "@/design/layouts";
import { viewer } from "@/product/api-link";

export function Methodology() {
  return (
    <Section className="lp-trust" id="about" aria-labelledby="lp-about-title">
      <Container className="lp-trust-grid">
        <div className="lp-trust-copy">
          <p className="lp-eyebrow">Built on transparency</p>
          <h2 id="lp-about-title">
            Independent <em>by design.</em>
          </h2>
          <p>
            SalahAxis is an independent Islamic technology platform. Our mission
            is to make Islamic time, direction and knowledge more accessible
            through documented mathematics, transparent settings and thoughtful
            design.
          </p>
        </div>
        <div className="lp-trust-art">
          <Image
            src="/landing/trust-art.webp"
            fill
            sizes="(max-width: 900px) 100vw, 45vw"
            alt=""
          />
        </div>
        <div className="lp-pillar-grid">
          {(
            [
              [
                "layers",
                "Native Engine",
                "Our own TypeScript engines calculate prayer times, Qibla and calendar dates.",
                "View service status",
                "/status",
              ],
              [
                "settings",
                "Clear Settings",
                "Calculation methods and Asr conventions remain explicit and selectable.",
                "Explore calculation methods",
                viewer("/v1/methods"),
              ],
              [
                "shield",
                "Respect for Practice",
                "Calculated dates are not local religious confirmations. Follow your local masjid where appropriate.",
                "Read data and practice notices",
                "/data-notices",
              ],
            ] as const
          ).map(([icon, title, copy, link, href]) => (
            <article className="lp-pillar" key={title}>
              <Icon name={icon} />
              <h3>{title}</h3>
              <p>{copy}</p>
              <Link href={href}>
                {link}
                <Icon name="arrow" />
              </Link>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
