import Link from "next/link";
import { Icon } from "@/design/product-icons";
import { Container, Section } from "@/design/layouts";
import { viewer } from "@/product/api-link";

export function Methodology() {
  return (
    <Section
      density="compact"
      className="lp-trust"
      id="about"
      aria-labelledby="lp-about-title"
    >
      <Container className="lp-trust-grid">
        <div className="lp-trust-copy">
          <p className="lp-eyebrow">Built on transparency</p>
          <h2 id="lp-about-title">
            Independent <em>by design.</em>
          </h2>
          <p>
            SalahAxis uses its own calculation engine and makes its methods
            visible.
          </p>
          <Link className="lp-methodology-link" href="/data-notices">
            Read our methodology <Icon name="arrow" />
          </Link>
        </div>
        <div className="lp-trust-art" aria-hidden="true">
          <svg viewBox="0 0 520 250" fill="none" focusable="false">
            <g stroke="currentColor" strokeWidth="1" opacity=".48">
              <path d="M75 210 A185 185 0 0 1 445 210" />
              <path d="M125 210 A135 135 0 0 1 395 210" />
              <path d="M175 210 A85 85 0 0 1 345 210" />
              <path d="M260 16 V210 M62 170 H458 M102 116 H418" />
              <path d="M100 210 L400 65 M260 210 L445 210" />
            </g>
            <path
              d="M14 234 Q260 150 506 234 M90 210 C210 211 375 168 398 61"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <g fill="currentColor">
              <circle cx="260" cy="210" r="5" />
              <circle cx="398" cy="61" r="3" />
              <circle cx="126" cy="116" r="2" />
              <circle cx="445" cy="210" r="2" />
            </g>
          </svg>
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
