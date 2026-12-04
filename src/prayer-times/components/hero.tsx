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
          Keep your <em>Salah</em> on time.
        </h1>
        <div className="pt-actions">
          <ButtonLink href="#today" className="lp-gold">
            See today’s prayer times <Icon name="arrow" />
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
