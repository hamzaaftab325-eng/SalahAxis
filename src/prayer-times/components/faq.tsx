import { FaqSection } from "@/design/site-shell";
import { questions } from "@/prayer-times/content";

export function Faq() {
  return (
    <FaqSection
      items={questions.map(([q, a]) => ({ q, a }))}
      description="Understand your schedule, calculation preferences and local practice."
      methodologyHref="#methodology"
    />
  );
}
