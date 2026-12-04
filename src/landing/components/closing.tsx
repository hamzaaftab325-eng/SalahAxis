import Image from "next/image";
import { ButtonLink } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { Container, Section } from "@/design/layouts";

export function Closing() {
  return (
    <Section className="lp-closing" aria-labelledby="lp-closing-title">
      <Image src="/landing/closing-landscape.webp" fill sizes="100vw" alt="" />
      <Container>
        <h2 id="lp-closing-title">
          A clearer connection to your daily practice.
        </h2>
        <p>
          Explore the tools that help you understand Islamic time, find your
          direction and plan your day.
        </p>
        <div className="lp-actions">
          <ButtonLink href="#prayer-times" className="lp-gold">
            View Prayer Times
            <Icon name="arrow" />
          </ButtonLink>
          <ButtonLink href="#tools" className="lp-outline">
            Explore All Tools
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
