import { ButtonLink } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { Container, Section } from "@/design/layouts";

export function Closing() {
  return (
    <Section className="pt-closing">
      <Container className="pt-closing-layout">
        <div>
          <h2>Make time for what matters.</h2>
          <p lang="ar" dir="rtl">
            وَأَقِمِ الصَّلَاةَ لِذِكْرِي
          </p>
          <p>Establish prayer to remember Me.</p>
          <small>Surah Taha · 20:14 · excerpt, paraphrased meaning</small>
        </div>
        <ButtonLink className="lp-gold" href="#today">
          View today’s prayer times <Icon name="arrow" />
        </ButtonLink>
      </Container>
    </Section>
  );
}
