"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button, ButtonLink, TextInput } from "./components";
import { useSiteMotion, useSiteTheme } from "./site-theme";
import { Icon } from "./icons";
import { SectionHeading } from "./site-primitives";
import {
  plannerNavigation,
  homeResources as resources,
  siteFooterGroups,
  type SiteNavItem,
} from "./site-navigation";

export function BrandLockup({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      href="/"
      className="sa-site-brand"
      data-inverse={inverse}
      aria-label="SalahAxis home"
    >
      <Image
        className="sa-brand-light"
        src="/brand/mark-light.svg"
        alt=""
        width={40}
        height={40}
        unoptimized
      />
      <Image
        className="sa-brand-dark"
        src="/brand/mark-dark.svg"
        alt=""
        width={40}
        height={40}
        unoptimized
      />
      <span>SalahAxis</span>
    </Link>
  );
}

export function SiteHeader({
  activePath,
  tone = "surface",
  dark,
  toggleTheme,
  navigation = plannerNavigation,
  actions,
  below,
  primaryAction,
  onMenuOpen,
  id: headerId,
}: {
  activePath: string;
  tone?: "surface" | "navy";
  dark: boolean;
  toggleTheme: () => void;
  navigation?: readonly SiteNavItem[];
  actions?: (closeMenu: () => void) => ReactNode;
  below?: ReactNode;
  primaryAction?: ReactNode;
  onMenuOpen?: () => void;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const menu = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLElement>(null);
  function close() {
    setOpen(false);
    root.current?.querySelectorAll("details[open]").forEach((item) => {
      item.removeAttribute("open");
    });
  }
  useEffect(() => {
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setOpen(false);
        root.current?.querySelectorAll("details[open]").forEach((item) => {
          item.removeAttribute("open");
        });
      }
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  return (
    <header
      ref={root}
      id={headerId}
      className="sa-site-header"
      data-tone={tone}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented && open) {
          event.preventDefault();
          close();
          menu.current?.focus();
        }
      }}
    >
      <div className="sa-site-wrap sa-site-nav-row">
        <BrandLockup inverse={tone === "navy"} />
        <Button
          ref={menu}
          variant="ghost"
          className="sa-site-menu lp-icon-button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-controls={id}
          aria-expanded={open}
          onClick={() => {
            if (!open) onMenuOpen?.();
            setOpen(!open);
          }}
        >
          <Icon name={open ? "close" : "menu"} />
        </Button>
        <nav id={id} aria-label="Main navigation" data-open={open}>
          {navigation.map((item) => {
            const current = item.current ?? item.href === activePath;
            return item.children ? (
              <details
                key={item.href}
                name={id + "-dropdown"}
                className="sa-site-dropdown"
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget))
                    event.currentTarget.open = false;
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape" && event.currentTarget.open) {
                    event.preventDefault();
                    event.stopPropagation();
                    event.currentTarget.open = false;
                    event.currentTarget.querySelector("summary")?.focus();
                  }
                }}
              >
                <summary aria-current={current ? "page" : undefined}>
                  {item.label}
                  <Icon name="chevron" />
                </summary>
                <div className="sa-site-dropdown-links">
                  <div className="sa-mega-links">
                    <p className="lp-eyebrow">Explore {item.label}</p>
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        aria-current={
                          child.href === activePath ? "page" : undefined
                        }
                        onClick={close}
                      >
                        {child.label}
                        <Icon name="arrow" />
                      </Link>
                    ))}
                  </div>
                  {item.feature && (
                    <Link
                      className="sa-mega-feature"
                      href={item.feature.href}
                      onClick={close}
                    >
                      <Image
                        src={item.feature.image}
                        alt=""
                        width={438}
                        height={220}
                      />
                      <strong>{item.feature.label}</strong>
                      <span>{item.feature.description}</span>
                    </Link>
                  )}
                </div>
              </details>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current ? "page" : undefined}
                onClick={close}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="sa-site-actions">
          {actions?.(close)}
          <Button
            variant="ghost"
            className="lp-icon-button"
            aria-label={dark ? "Light mode" : "Dark mode"}
            aria-pressed={dark}
            onClick={toggleTheme}
          >
            <Icon name={dark ? "sun" : "moon"} />
          </Button>
        </div>
        {primaryAction && (
          <div className="sa-site-primary-action">{primaryAction}</div>
        )}
      </div>
      {below}
    </header>
  );
}

function Search({ closeSearch }: { closeSearch: () => void }) {
  const [query, setQuery] = useState("");
  const id = useId();
  const results = resources.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section
      id="lp-search-panel"
      className="sa-site-search lp-wrap"
      aria-labelledby={id}
      onKeyDownCapture={(event) => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          closeSearch();
        }
      }}
    >
      <div className="sa-site-search-heading">
        <h2 id={id}>Search SalahAxis</h2>
        <Button
          variant="ghost"
          className="lp-icon-button"
          aria-label="Close search"
          onClick={closeSearch}
        >
          <Icon name="close" />
        </Button>
      </div>
      <label htmlFor="lp-search-input">Search tools and resources</label>
      <TextInput
        id="lp-search-input"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="sa-site-search-links">
        {results.map((item) => (
          <Link key={item.label} href={item.href} onClick={closeSearch}>
            {item.label}
            <Icon name="arrow" />
          </Link>
        ))}
        {!results.length && <p>No matching resources.</p>}
      </div>
    </section>
  );
}

export function ProductHeader({
  activePath,
  dark,
  toggleTheme,
}: {
  activePath: string;
  dark: boolean;
  toggleTheme: () => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const searchTrigger = useRef<HTMLButtonElement>(null);
  function closeSearch() {
    setSearchOpen(false);
    searchTrigger.current?.focus({ preventScroll: true });
  }
  return (
    <SiteHeader
      id="top"
      activePath={activePath}
      navigation={plannerNavigation}
      dark={dark}
      toggleTheme={toggleTheme}
      onMenuOpen={() => setSearchOpen(false)}
      actions={(closeMenu) => (
          <Button
            ref={searchTrigger}
            variant="ghost"
            className="lp-icon-button"
            aria-label="Search SalahAxis"
            aria-expanded={searchOpen}
            aria-controls={searchOpen ? "lp-search-panel" : undefined}
            onClick={() => {
              closeMenu();
              setSearchOpen((value) => !value);
            }}
          >
            <Icon name="search" />
          </Button>
      )}
      primaryAction={
        <ButtonLink href="/prayer-times#today" className="lp-gold">
          View Prayer Times <Icon name="arrow" />
        </ButtonLink>
      }
      below={searchOpen ? <Search closeSearch={closeSearch} /> : null}
    />
  );
}

export function SitePreferences() {
  const { dark, toggleTheme, followSystem } = useSiteTheme();
  const { motion, toggleMotion } = useSiteMotion();
  return (
    <>
      <Button variant="ghost" aria-pressed={dark} onClick={toggleTheme}>
        <Icon name={dark ? "sun" : "moon"} />
        {dark ? "Light appearance" : "Dark appearance"}
      </Button>
      <Button variant="ghost" onClick={followSystem}>
        Use system appearance
      </Button>
      <Button variant="ghost" aria-pressed={motion} onClick={toggleMotion}>
        <Icon name="settings" /> Motion {motion ? "on" : "off"}
      </Button>
    </>
  );
}

export function SiteFooter({
  year,
  tone = "green",
  preferences,
  description = "Independent Islamic technology for everyday life.",
}: {
  year: number;
  tone?: "green" | "navy";
  preferences?: ReactNode;
  description?: string;
}) {
  const [repinned, setRepinned] = useState(false);
  return (
    <footer
      className="sa-site-footer"
      data-tone={tone}
      data-repinned={repinned}
    >
      <div className="sa-site-wrap">
        <div className="sa-footer-top">
          <div className="sa-site-footer-brand">
            <BrandLockup inverse />
            <p>{description}</p>
          </div>
          <Button
            variant="ghost"
            className="sa-footer-top-action"
            onClick={() => window.scrollTo({ top: 0, behavior: "auto" })}
          >
            Back to top <Icon name="arrow" />
          </Button>
        </div>
        <div className="sa-site-footer-grid" data-preferences={!!preferences}>
          {siteFooterGroups.map((group) => (
            <div key={group.heading}>
              <h3>{group.heading}</h3>
              {group.links.map((item) => (
                <Link key={item.href + item.label} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </div>
          ))}
          {preferences && (
            <div>
              <h3>Website Preferences</h3>
              {preferences}
            </div>
          )}
        </div>
      </div>
      <div className="sa-footer-paper">
        <div className="sa-site-wrap">
          <button
            type="button"
            className="sa-footer-pin"
            aria-label="Re-pin decorative paper edge"
            aria-pressed={repinned}
            onClick={() => setRepinned((value) => !value)}
          >
            <svg viewBox="0 0 48 64" aria-hidden="true">
              <path d="M23 35h3l-2 26z" fill="#a4a7a0" />
              <path
                d="M16 15h16l-2 17 9 7v6H9v-6l9-7z"
                fill="var(--sa-site-accent)"
              />
              <ellipse cx="24" cy="13" rx="17" ry="8" fill="#f7d99b" />
              <ellipse cx="20" cy="10" rx="7" ry="2" fill="#fff6df" />
            </svg>
          </button>
          <p className="sa-footer-tagline">Faith. Time. Precision.</p>
          <p className="sa-footer-wordmark" aria-hidden="true">
            SalahAxis
          </p>
          <div className="sa-site-legal">
            <span>© {year} SalahAxis. All rights reserved.</span>
            <span>
              Calculated guidance is not a substitute for local religious
              authority confirmation.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function FaqList({
  items,
  className,
  marker = "plus",
}: {
  items: readonly { q: string; a: string }[];
  className?: string;
  marker?: "plus" | "chevron";
}) {
  const group = useId();
  return (
    <div className={["sa-site-faq", className].filter(Boolean).join(" ")}>
      {items.map(({ q, a }, i) => (
        <details key={q} name={group} open={i === 0}>
          <summary>
            {q}
            {marker === "chevron" ? (
              <Icon name="chevron" />
            ) : (
              <span aria-hidden="true" className="sa-faq-plus" />
            )}
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqSection({
  items,
  description,
  methodologyHref,
}: {
  items: readonly { q: string; a: string }[];
  description: string;
  methodologyHref: string;
}) {
  return (
    <section
      id="faq"
      className="sa-site-wrap sa-page-section sa-faq-section"
      aria-labelledby="site-faq-title"
    >
      <SectionHeading
        className="sa-faq-intro"
        id="site-faq-title"
        eyebrow="Your questions, answered"
        title="Frequently Asked Questions"
        description={description}
        action={
          <Link className="sa-faq-method" href={methodologyHref}>
            Explore our methodology <Icon name="arrow" />
          </Link>
        }
      />
      <FaqList items={items} />
    </section>
  );
}

export function ProductShell({
  dark,
  motion = true,
  className,
  skipTo,
  header,
  footer,
  children,
}: {
  dark: boolean;
  motion?: boolean;
  className?: string;
  skipTo: string;
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={["sa-shell", "sa-product-shell", className]
        .filter(Boolean)
        .join(" ")}
      data-theme={dark ? "dark" : "light"}
      data-motion={motion ? "on" : "off"}
    >
      <a className="lp-skip" href={skipTo}>
        Skip to content
      </a>
      {header}
      <main>{children}</main>
      {footer}
    </div>
  );
}
