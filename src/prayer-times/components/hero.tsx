import Image from "next/image";
import { ButtonLink } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { Container } from "@/design/layouts";

export function Hero() {
  return (
    <section className="pt-hero" aria-labelledby="pt-title">
      <Image
        className="pt-hero-art"
        src="/prayer-times/courtyard.webp"
        fill
        priority
        sizes="100vw"
        alt=""
      />
      <Container className="pt-hero-copy">
        <p className="lp-eyebrow">Islamic prayer times</p>
        <h1 id="pt-title" tabIndex={-1}>
          Accurate Prayer Times for <em>Every Location</em>
        </h1>
        <p className="pt-hero-description">
          Stay connected to your daily Salah with location-based prayer times,
          a live countdown and personalized Islamic timetables.
        </p>
        <div className="pt-actions">
          <ButtonLink href="#today" className="lp-gold">
            See today’s prayer times <Icon name="arrow" />
          </ButtonLink>
        </div>
        <ul className="pt-hero-trust" aria-label="Calculation principles">
          <li>
            <Icon name="check" /> Native calculations
          </li>
          <li>
            <Icon name="check" /> Multiple methods
          </li>
          <li>
            <Icon name="check" /> Transparent methodology
          </li>
        </ul>
      </Container>
    </section>
  );
}
