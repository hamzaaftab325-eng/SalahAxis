import { ButtonLink } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { Container, Section } from "@/design/layouts";

export function Closing() {
  return (
    <Section className="pt-closing">
      <Container>
        <p lang="ar" dir="rtl">
          وَأَقِمِ الصَّلَاةَ لِذِكْرِي
        </p>
        <h2>Make time for what matters.</h2>
        <p>
          Stay connected to your daily prayers with thoughtful planning,
          transparent calculations and tools designed around your practice.
        </p>
        <p>Establish prayer to remember Me.</p>
        <small>Surah Taha · 20:14 · excerpt, paraphrased meaning</small>
        <div className="pt-actions">
          <ButtonLink className="lp-gold" href="#today">
            View today’s prayer times <Icon name="arrow" />
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
