import { SectionHeading } from "@/design/site-primitives";

export function Heading({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <SectionHeading
      className="pt-heading"
      eyebrow={eyebrow}
      title={title}
      description={text}
    />
  );
}
