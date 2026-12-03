"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState, type ReactNode } from "react";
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
  description,
  actions,
  below,
  mobileAction,
  onMenuOpen,
  id: headerId,
}: {
  activePath: string;
  tone?: "surface" | "navy";
  dark: boolean;
  toggleTheme: () => void;
  navigation?: readonly SiteNavItem[];
  description?: ReactNode;
  actions?: (closeMenu: () => void) => ReactNode;
  below?: ReactNode;
  mobileAction?: ReactNode;
  onMenuOpen?: () => void;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const menu = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
  }
  return (
    <header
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
        <div className="sa-site-brand-group">
          <BrandLockup inverse={tone === "navy"} />
          {description && (
            <span className="sa-site-description">{description}</span>
          )}
        </div>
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
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      aria-current={
                        child.href === activePath ? "page" : undefined
                      }
                      onClick={(event) => {
                        const parent = event.currentTarget.closest("details");
                        if (parent) parent.open = false;
                        close();
                      }}
                    >
                      {child.label}
                    </Link>
                  ))}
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
        {mobileAction && (
          <div className="sa-site-mobile-action">{mobileAction}</div>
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
      description="Independent Islamic Technology"
      onMenuOpen={() => setSearchOpen(false)}
      actions={(closeMenu) => (
        <>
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
          <ButtonLink
            href="/#tools"
            className="lp-outline sa-site-home-explore"
          >
            Explore Tools
          </ButtonLink>
          <ButtonLink
            href="/prayer-times#today"
            className="lp-gold sa-site-home-cta"
          >
            View Prayer Times <Icon name="arrow" />
          </ButtonLink>
        </>
      )}
      mobileAction={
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
  return (
    <footer className="sa-site-footer" data-tone={tone}>
      <div className="sa-site-wrap">
        <div className="sa-site-footer-grid" data-preferences={!!preferences}>
          <div className="sa-site-footer-brand">
            <BrandLockup inverse />
            <strong>Faith. Time. Precision.</strong>
            <p>{description}</p>
          </div>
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
        <div className="sa-site-legal">
          <span>© {year} SalahAxis. All rights reserved.</span>
          <span>
            Calculated guidance is not a substitute for local religious
            authority confirmation.
          </span>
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
