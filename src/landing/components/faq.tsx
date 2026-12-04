import { FaqSection } from "@/design/site-shell";
import { faq } from "@/landing/content";

export function Faq() {
  return (
    <FaqSection
      items={faq}
      description="Clear answers to common questions about prayer times, Qibla and the Islamic calendar."
      methodologyHref="#about"
    />
  );
}
