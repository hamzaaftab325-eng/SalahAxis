import { ButtonLink } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { Container, Section } from "@/design/layouts";

export function Closing() {
  return (
    <Section
      density="compact"
      className="lp-closing"
      aria-labelledby="lp-closing-title"
    >
      <Container>
        <h2 id="lp-closing-title">
          A clearer connection to your daily practice.
        </h2>
        <div className="lp-actions">
          <ButtonLink href="#prayer-times">
            View Prayer Times <Icon name="arrow" />
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
