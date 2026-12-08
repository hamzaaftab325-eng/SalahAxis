"use client";

import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/design/components";
import { Container, Section } from "@/design/layouts";
import { Icon, type IconName } from "@/design/product-icons";
import {
  ProductHeader,
  ProductShell,
  SiteFooter,
  SitePreferences,
} from "@/design/site-shell";
import { useSiteMotion, useSiteTheme } from "@/design/site-theme";
import type { NameRecord, NameSource } from "@/engines/names";
import { NamesDirectory } from "./names-directory";

const principles: { icon: IconName; title: string; description: string }[] = [
  {
    icon: "book",
    title: "Arabic-first reading",
    description: "Clear Arabic text and transliteration.",
  },
  {
    icon: "shield",
    title: "Source transparency",
    description: "Review status and rights shown openly.",
  },
  {
    icon: "layers",
    title: "Organized learning",
    description: "Search, browse and study at your pace.",
  },
];

const faqs = [
  {
    question: "What does Asma ul Husna mean?",
    answer:
      "Asma ul Husna refers to the beautiful names of Allah. This page is designed to help readers explore and study their meanings with care.",
  },
  {
    question: "Why is the directory not available yet?",
    answer:
      "SalahAxis requires qualified religious review and source-specific translation rights before releasing its collection. The prepared draft is not an approved source.",
  },
  {
    question: "Will the numbering be universal?",
    answer:
      "Numbering will identify the selected edition. It should not be treated as a universal canonical ordering.",
  },
  {
    question: "Can I listen to the names on this page?",
    answer:
      "Audio is not available. Any recordings require separate content and recording-rights review before publication.",
  },
];

const related: { href: string; title: string; icon: IconName }[] = [
  { href: "/prayer-times", title: "Prayer Times", icon: "clock" },
  { href: "/qibla-finder", title: "Qibla Finder", icon: "compass" },
  { href: "/islamic-calendar", title: "Islamic Calendar", icon: "calendar" },
  { href: "/hijri-converter", title: "Hijri Date Converter", icon: "calendar" },
];

export function NamesPage({
  year,
  records,
  source,
}: {
  year: number;
  records: readonly NameRecord[];
  source: NameSource | null;
}) {
  const { dark, toggleTheme } = useSiteTheme();
  const { motion } = useSiteMotion();
  return (
    <ProductShell
      className="lp-shell an-shell"
      dark={dark}
      motion={motion}
      skipTo="#an-title"
      header={
        <ProductHeader
          activePath="/99-names-of-allah"
          dark={dark}
          toggleTheme={toggleTheme}
        />
      }
      footer={<SiteFooter year={year} preferences={<SitePreferences />} />}
    >
      <section className="an-hero" aria-labelledby="an-title">
        <div className="an-hero-art" aria-hidden="true">
          <Image
            src="/landing/hero-architecture.webp"
            alt=""
            width={3840}
            height={1920}
            sizes="100vw"
            priority
          />
        </div>
        <Container className="an-hero-content">
          <div className="an-hero-copy">
            <p className="lp-eyebrow">Asma ul Husna</p>
            <h1 id="an-title">
              The 99 Names of <em>Allah.</em>
            </h1>
            <p>
              Discover the beautiful names of Allah through thoughtful study,
              clear Arabic typography and source-conscious learning.
            </p>
            <div className="an-actions">
              <ButtonLink href="#names-directory" className="lp-gold">
                <Icon name="book" /> Browse directory
              </ButtonLink>
              <ButtonLink href="#an-about" variant="ghost">
                Learn more <Icon name="arrow" />
              </ButtonLink>
            </div>
          </div>
          <div className="an-medallion" aria-hidden="true">
            <svg viewBox="0 0 320 320">
              <defs>
                <linearGradient id="an-metal" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#fff1c6" />
                  <stop offset=".45" stopColor="#b98536" />
                  <stop offset=".7" stopColor="#f7dda1" />
                  <stop offset="1" stopColor="#8d602c" />
                </linearGradient>
                <radialGradient id="an-face">
                  <stop stopColor="#19523d" />
                  <stop offset="1" stopColor="#062d24" />
                </radialGradient>
              </defs>
              {Array.from({ length: 8 }, (_, i) => (
                <rect
                  key={i}
                  x="53"
                  y="53"
                  width="214"
                  height="214"
                  rx="12"
                  transform={"rotate(" + i * 22.5 + " 160 160)"}
                  fill="none"
                  stroke="url(#an-metal)"
                  strokeWidth="2.2"
                />
              ))}
              <circle cx="160" cy="160" r="126" fill="url(#an-metal)" />
              <circle
                cx="160"
                cy="160"
                r="119"
                fill="url(#an-face)"
                stroke="#fff1c6"
                strokeWidth="1.5"
              />
              <circle
                cx="160"
                cy="160"
                r="107"
                fill="none"
                stroke="#d3ad67"
                strokeDasharray="1 5"
                strokeWidth="1.5"
              />
            </svg>
            <span lang="ar" dir="rtl">
              الله
            </span>
          </div>
        </Container>
      </section>
      <Container className="an-body">
        <div className="an-principles">
          {principles.map((item) => (
            <article key={item.title}>
              <Icon name={item.icon} />
              <div>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>
        <NamesDirectory records={records} source={source} />
        <Section
          id="an-about"
          className="an-about"
          aria-labelledby="an-about-title"
        >
          <div className="an-about-art" aria-hidden="true">
            <Image
              src="/landing/trust-art.webp"
              alt=""
              width={1024}
              height={576}
              sizes="(max-width: 760px) 100vw, 48vw"
            />
          </div>
          <div>
            <p className="lp-eyebrow">Understanding Asma ul Husna</p>
            <h2 id="an-about-title">
              Learn with <em>care and clarity.</em>
            </h2>
            <p>
              Learning the names involves more than memorizing a list. Give
              attention to Arabic wording, the context of its meaning and
              reliable teaching.
            </p>
            <p>
              Our collection will be published only after the required religious
              and rights reviews are complete.
            </p>
            <Link href="/data-notices">Sources and methodology →</Link>
          </div>
        </Section>
        <Section className="an-study" aria-labelledby="an-study-title">
          <div>
            <p className="lp-eyebrow">A practical guide</p>
            <h2 id="an-study-title">Make space for learning.</h2>
          </div>
          <ol>
            <li>Set aside time to study a small number of names.</li>
            <li>Read explanations from qualified, reliable teachers.</li>
            <li>Review what you learn and note questions for further study.</li>
          </ol>
        </Section>
        <Section className="an-faq" aria-labelledby="an-faq-title">
          <div>
            <p className="lp-eyebrow">Questions and answers</p>
            <h2 id="an-faq-title">Frequently asked questions</h2>
          </div>
          <div>
            {faqs.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </Section>
        <Section className="an-related" aria-labelledby="an-related-title">
          <h2 id="an-related-title">Explore more with SalahAxis</h2>
          <div>
            {related.map((item) => (
              <Link href={item.href} key={item.href}>
                <Icon name={item.icon} />
                <span>{item.title}</span>
                <Icon name="arrow" />
              </Link>
            ))}
          </div>
        </Section>
      </Container>
    </ProductShell>
  );
}
