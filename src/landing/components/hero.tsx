import Image from "next/image";
import { ButtonLink } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { Container } from "@/design/layouts";

export function Hero() {
  return (
    <section className="lp-hero" aria-labelledby="lp-title">
      <div className="lp-hero-image">
        <Image
          src="/landing/hero-architecture.webp"
          fill
          priority
          sizes="100vw"
          alt="Illustrated view of the Kaaba framed by a carved Islamic arch"
        />
      </div>
      <Container className="lp-hero-grid">
        <div className="lp-hero-copy">
          <p className="lp-eyebrow">Faith. Time. Precision.</p>
          <h1 id="lp-title" tabIndex={-1}>
            The rhythm
            <br />
            of <em>your day.</em>
          </h1>
          <p className="lp-hero-description">
            Prayer times, Qibla direction, Islamic calendar and essential tools
            — built on an independent calculation engine with transparent
            methods.
          </p>
          <div className="lp-actions">
            <ButtonLink href="#prayer-times" className="lp-gold">
              View Prayer Times
              <Icon name="arrow" />
            </ButtonLink>
            <ButtonLink href="#tools" className="lp-outline">
              Explore Tools
            </ButtonLink>
          </div>
          <div className="lp-values">
            <span>
              <Icon name="layers" />
              Independent
              <br />
              calculations
            </span>
            <span>
              <Icon name="shield" />
              Transparent
              <br />
              methodology
            </span>
            <span>
              <Icon name="compass" />
              Purposeful
              <br />
              design
            </span>
          </div>
        </div>
      </Container>
    </section>
  );
}
