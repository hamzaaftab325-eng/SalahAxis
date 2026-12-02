"use client";

import type { ReactNode } from "react";
import { Accordion } from "./advanced";
import { ButtonLink, PreviewCard } from "./components";
import { Icon } from "./icons";
import { Grid, SectionHeading, Surface } from "./layouts";
import { Reveal, Stagger } from "./reveal";

type NavItem = { label: string; href: string };

export function Navigation({ links }: { links: readonly NavItem[] }) {
  return (
    <nav className="sa-pattern-nav" aria-label="Navigation specimen">
      <strong>SalahAxis</strong>
      <details>
        <summary>
          <Icon name="menu" /> Navigation links
        </summary>
        <div>
          {links.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </div>
      </details>
    </nav>
  );
}

export function HeroPattern({
  variant = "split",
  title,
  description,
  href,
  children,
}: {
  variant?: "split" | "center";
  title: string;
  description: string;
  href: string;
  children: ReactNode;
}) {
  return (
    <div className={"sa-hero-pattern sa-hero-pattern-" + variant}>
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
        <ButtonLink href={href}>
          Explore the library <Icon name="arrow" />
        </ButtonLink>
      </div>
      <div className="sa-hero-pattern-art">{children}</div>
    </div>
  );
}

export function Bento({ children }: { children: ReactNode }) {
  return <div className="sa-bento">{children}</div>;
}

export function TrustPattern({
  items,
}: {
  items: readonly { title: string; detail: string }[];
}) {
  return (
    <div className="sa-trust-pattern">
      {items.map((item) => (
        <div key={item.title}>
          <Icon name="shield" />
          <strong>{item.title}</strong>
          <p>{item.detail}</p>
        </div>
      ))}
    </div>
  );
}

export function FooterPattern({
  groups,
}: {
  groups: readonly { title: string; links: readonly NavItem[] }[];
}) {
  return (
    <div className="sa-footer-pattern">
      <strong>SalahAxis</strong>
      {groups.map((group) => (
        <div key={group.title}>
          <h3>{group.title}</h3>
          {group.links.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </div>
      ))}
    </div>
  );
}

const navigation = [
  { label: "Primitives", href: "#primitives" },
  { label: "Product components", href: "#product-specimens" },
  { label: "Service status", href: "/status" },
];

export function PatternCatalog() {
  return (
    <section
      className="sa-wrap sa-section"
      id="pattern-library"
      aria-labelledby="pattern-title"
    >
      <SectionHeading
        id="pattern-title"
        label="Independent section patterns"
        title="Compose with confidence."
      >
        Section specimens remain separate from the future homepage.
      </SectionHeading>
      <Grid>
        <PreviewCard id="navigation-pattern" title="Responsive navigation">
          <Navigation links={navigation} />
        </PreviewCard>
        <PreviewCard id="hero-pattern" title="Split and centered hero">
          <HeroPattern
            title="Time and direction"
            description="A balanced content and instrument layout."
            href="#product-specimens"
          >
            <Icon name="compass" />
          </HeroPattern>
          <HeroPattern
            variant="center"
            title="Faith. Time. Precision."
            description="A centered editorial alternative."
            href="#primitives"
          >
            <Icon name="mosque" />
          </HeroPattern>
        </PreviewCard>
        <PreviewCard id="bento-pattern" title="Asymmetric bento">
          <Reveal>
            <Bento>
              <Surface tone="brand">
                <Icon name="compass" />
                <strong>Primary instrument</strong>
                <span>One leading visual.</span>
              </Surface>
              <Surface>
                <Icon name="calendar" />
                <strong>Supporting detail</strong>
              </Surface>
              <Surface tone="quiet">
                <Icon name="sun" />
                <strong>Supporting statistic</strong>
              </Surface>
            </Bento>
          </Reveal>
        </PreviewCard>
        <PreviewCard id="trust-pattern" title="Trust and transparency">
          <Stagger>
            <TrustPattern
              items={[
                { title: "Independent", detail: "Native calculation methods." },
                { title: "Transparent", detail: "Documented limitations." },
              ]}
            />
          </Stagger>
        </PreviewCard>
        <PreviewCard id="faq-pattern" title="FAQ section">
          <Accordion
            items={[
              {
                id: "scope",
                title: "What is calculated guidance?",
                content: (
                  <p>It is not an authority-confirmed religious date.</p>
                ),
              },
              {
                id: "method",
                title: "Where are the methods documented?",
                content: <a href="/data-notices">Data and licensing notices</a>,
              },
            ]}
          />
        </PreviewCard>
        <PreviewCard id="footer-pattern" title="Grouped footer">
          <FooterPattern
            groups={[
              { title: "Library", links: navigation.slice(0, 2) },
              { title: "Resources", links: navigation.slice(2) },
            ]}
          />
        </PreviewCard>
      </Grid>
    </section>
  );
}
