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
import { CalendarNotice } from "@/components/calendar-notice";
import { ConversionWorkspace } from "./conversion-workspace";

const steps: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "convert",
    title: "Choose a direction",
    text: "Convert Gregorian to Hijri or Hijri to Gregorian.",
  },
  {
    icon: "calendar",
    title: "Select the date",
    text: "Enter a civil date and choose a supported calendar method.",
  },
  {
    icon: "check",
    title: "Read the result",
    text: "See the equivalent date and the calculation convention used.",
  },
];

const questions = [
  {
    q: "Why does a Hijri date sometimes differ?",
    a: "Calendar conventions and local moon-sighting decisions can differ. A calculated date is not a local announcement.",
  },
  {
    q: "Which calculation methods are supported?",
    a: "Umm al-Qura uses a reviewed table derived from ICU. Mathematical Hijri uses an arithmetic calendar convention. Other methods are not currently available.",
  },
  {
    q: "Can I convert historical or future dates?",
    a: "Yes, within the supported date range of the selected method. Umm al-Qura covers 1300–1600 AH. Unavailable dates are reported rather than estimated using another method.",
  },
  {
    q: "Does the result confirm Ramadan or Eid?",
    a: "No. It is a civil date conversion, not a religious confirmation or a live moon-sighting report. Follow your local masjid if unsure.",
  },
];

const related: {
  href: string;
  title: string;
  text: string;
  icon: IconName;
}[] = [
  {
    href: "/islamic-calendar",
    title: "Islamic Calendar",
    text: "Explore calculated Hijri months and events.",
    icon: "calendar",
  },
  {
    href: "/prayer-times",
    title: "Prayer Times",
    text: "Plan your daily prayers.",
    icon: "clock",
  },
  {
    href: "/qibla-finder",
    title: "Qibla Finder",
    text: "Find the calculated direction of Makkah.",
    icon: "compass",
  },
];

export function HijriConverter({ year }: { year: number }) {
  const { dark, toggleTheme } = useSiteTheme();
  const { motion } = useSiteMotion();
  return (
    <ProductShell
      className="lp-shell hc-shell"
      dark={dark}
      motion={motion}
      skipTo="#hc-title"
      header={
        <ProductHeader
          activePath="/hijri-converter"
          dark={dark}
          toggleTheme={toggleTheme}
        />
      }
      footer={<SiteFooter year={year} preferences={<SitePreferences />} />}
    >
      <section className="hc-hero" aria-labelledby="hc-title">
        <div className="hc-hero-art">
          <Image
            src="/hijri-converter/madinah-hero.avif"
            alt=""
            width={3840}
            height={2160}
            sizes="100vw"
            priority
          />
        </div>
        <Container className="hc-hero-content">
          <p className="lp-eyebrow">Hijri date converter</p>
          <h1 id="hc-title">
            Between two calendars. <em>One moment in time.</em>
          </h1>
          <p>
            Convert Gregorian and Hijri dates with SalahAxis’s independent
            calendar calculations. A clear result, with its method explained.
          </p>
          <ButtonLink href="#date-converter" className="lp-gold">
            Convert a date <Icon name="arrow" />
          </ButtonLink>
        </Container>
      </section>
      <Container className="hc-body">
        <ConversionWorkspace />
        <Section className="hc-steps" aria-labelledby="hc-steps-title">
          <div>
            <p className="lp-eyebrow">How it works</p>
            <h2 id="hc-steps-title">Three simple steps</h2>
          </div>
          <ol>
            {steps.map((step, index) => (
              <li key={step.title}>
                <span className="hc-icon">
                  <Icon name={step.icon} />
                </span>
                <h3>
                  {index + 1}. {step.title}
                </h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </Section>
        <Section className="hc-methods" aria-labelledby="hc-methods-title">
          <div>
            <p className="lp-eyebrow">Supported conventions</p>
            <h2 id="hc-methods-title">Two native calendar methods.</h2>
            <p>Choose the convention that meets your calculation needs.</p>
          </div>
          <article>
            <Icon name="calendar" />
            <h3>Umm al-Qura</h3>
            <p>
              Reviewed ICU-derived table, covering 1300–1600 AH. Results are
              calculated, not locally confirmed.
            </p>
          </article>
          <article>
            <Icon name="layers" />
            <h3>Mathematical Hijri</h3>
            <p>
              Deterministic arithmetic dates using a repeating lunar calendar
              cycle.
            </p>
          </article>
          <Link href="/data-notices">Sources and methodology →</Link>
        </Section>
        <Section className="hc-editorial" aria-labelledby="hc-lunar-title">
          <Image
            src="/hijri-converter/lunar-instrument.avif"
            alt=""
            width={3840}
            height={2160}
            sizes="(max-width: 760px) 100vw, 50vw"
          />
          <div>
            <p className="lp-eyebrow">The Islamic calendar</p>
            <h2 id="hc-lunar-title">
              Time guided by the <em>moon.</em>
            </h2>
            <p>
              The Hijri calendar is a lunar calendar with twelve months. Its
              year numbering is associated with the Hijrah, the migration from
              Makkah to Madinah in 622 CE. Its months move through the solar
              seasons over time.
            </p>
            <ButtonLink href="/islamic-calendar" variant="subtle">
              Explore the Islamic Calendar <Icon name="arrow" />
            </ButtonLink>
          </div>
        </Section>
        <Section className="hc-variation" aria-labelledby="hc-variation-title">
          <div>
            <p className="lp-eyebrow">Understand the difference</p>
            <h2 id="hc-variation-title">Calculated dates and moon sighting</h2>
            <CalendarNotice />
          </div>
          <figure>
            <Image
              src="/hijri-converter/lunar-cycle.avif"
              alt=""
              width={3840}
              height={2160}
              sizes="(max-width: 760px) 100vw, 48vw"
            />
            <figcaption>
              Editorial illustration, not a live moon-phase observation.
            </figcaption>
          </figure>
        </Section>
        <Section className="hc-faq" aria-labelledby="hc-faq-title">
          <div>
            <p className="lp-eyebrow">Frequently asked questions</p>
            <h2 id="hc-faq-title">Understanding your date</h2>
          </div>
          <div>
            {questions.map(({ q, a }) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </Section>
        <Section className="hc-related" aria-labelledby="hc-related-title">
          <h2 id="hc-related-title">Explore more with SalahAxis</h2>
          <div>
            {related.map((item) => (
              <Link key={item.href} href={item.href}>
                <span className="hc-icon">
                  <Icon name={item.icon} />
                </span>
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.text}</small>
                </span>
                <Icon name="arrow" />
              </Link>
            ))}
          </div>
        </Section>
      </Container>
    </ProductShell>
  );
}
