"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button, ButtonLink, TextInput } from "./components";
import { useSiteMotion, useSiteTheme } from "./site-theme";
import { Icon, type IconName } from "./icons";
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

function HorizonInstrument({ icon }: { icon: IconName }) {
  return (
    <div className="sa-mega-instrument" aria-hidden="true">
      <svg viewBox="0 0 280 180" fill="none">
        <g stroke="currentColor" strokeWidth=".8">
          <circle cx="140" cy="90" r="74" />
          <circle cx="140" cy="90" r="62" strokeDasharray="1 5" />
          <circle cx="140" cy="90" r="46" />
          <path d="M140 16v148M66 90h148M88 38l104 104M192 38 88 142M140 24l17 66-17 66-17-66Z" />
          <ellipse
            cx="140"
            cy="90"
            rx="100"
            ry="36"
            transform="rotate(-28 140 90)"
          />
        </g>
        <circle cx="140" cy="90" r="4" fill="currentColor" />
      </svg>
      <Icon name={icon} />
    </div>
  );
}

function HorizonMenu({
  item,
  activePath,
  group,
  close,
}: {
  item: SiteNavItem;
  activePath: string;
  group: string;
  close: () => void;
}) {
  const [selected, setSelected] = useState(0);
  const children = item.children ?? [];
  const feature = children[selected] ?? children[0];
  const current =
    item.current ?? children.some((child) => child.href === activePath);
  if (!feature) return null;
  return (
    <details
      name={group}
      className="sa-site-dropdown"
      onToggle={(event) => {
        if (!event.currentTarget.open) setSelected(0);
      }}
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
        <div className="sa-site-wrap sa-horizon-grid">
          <div className="sa-mega-feature" data-preview-title={feature.label}>
            <div className="sa-mega-art" key={feature.href}>
              {feature.image ? (
                <Image
                  src={feature.image}
                  alt=""
                  width={640}
                  height={440}
                  sizes="(min-width: 1101px) 45vw, 1px"
                />
              ) : (
                <HorizonInstrument icon={feature.icon} />
              )}
            </div>
            <p className="sa-mega-kicker">{item.sectionLabel ?? item.label}</p>
            <h2>{feature.label}</h2>
            <p>{feature.description}</p>
            <Link href={feature.href} onClick={close}>
              Explore <Icon name="arrow" />
            </Link>
          </div>
          <div className="sa-mega-links">
            <p className="sa-mega-kicker">{item.sectionLabel ?? item.label}</p>
            {children.map((child, index) => (
              <Link
                key={child.href}
                href={child.href}
                aria-current={child.href === activePath ? "page" : undefined}
                data-preview-active={selected === index}
                onPointerEnter={() => setSelected(index)}
                onFocus={() => setSelected(index)}
                onClick={close}
              >
                <Icon name={child.icon} />
                <span>
                  <strong>{child.label}</strong>
                  <small>{child.description}</small>
                </span>
                <Icon name="arrow" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </details>
  );
}

export function SiteHeader({
  activePath,
  tone = "surface",
  dark,
  toggleTheme,
  navigation = plannerNavigation,
  search = false,
  primaryAction,
  id: headerId,
}: {
  activePath: string;
  tone?: "surface" | "navy";
  dark: boolean;
  toggleTheme: () => void;
  navigation?: readonly SiteNavItem[];
  search?: boolean;
  primaryAction?: ReactNode;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const id = useId();
  const menu = useRef<HTMLButtonElement>(null);
  const searchTrigger = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLElement>(null);
  function closeSearch() {
    setSearchOpen(false);
    searchTrigger.current?.focus({ preventScroll: true });
  }
  function close() {
    setOpen(false);
    root.current?.querySelectorAll("details[open]").forEach((item) => {
      item.removeAttribute("open");
    });
  }
  useEffect(() => {
    function outside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !root.current?.contains(event.target)
      ) {
        setOpen(false);
        setSearchOpen(false);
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
            if (open) close();
            else {
              setSearchOpen(false);
              setOpen(true);
            }
          }}
        >
          <Icon name={open ? "close" : "menu"} />
        </Button>
        <nav id={id} aria-label="Main navigation" data-open={open}>
          {navigation.map((item) => {
            const current = item.current ?? item.href === activePath;
            return item.children ? (
              <HorizonMenu
                key={item.href}
                item={item}
                activePath={activePath}
                group={id + "-dropdown"}
                close={close}
              />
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
          {search && (
            <Button
              ref={searchTrigger}
              variant="ghost"
              className="lp-icon-button"
              aria-label="Search SalahAxis"
              aria-expanded={searchOpen}
              aria-controls={searchOpen ? "lp-search-panel" : undefined}
              onClick={() => {
                close();
                setSearchOpen((value) => !value);
              }}
            >
              <Icon name="search" />
            </Button>
          )}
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
      {searchOpen && <Search closeSearch={closeSearch} />}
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
      className="sa-site-search sa-container"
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
  return (
    <SiteHeader
      id="top"
      activePath={activePath}
      navigation={plannerNavigation}
      dark={dark}
      toggleTheme={toggleTheme}
      search
      primaryAction={
        <ButtonLink href="/prayer-times" className="lp-gold">
          Prayer Times <Icon name="arrow" />
        </ButtonLink>
      }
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
  const [tearCount, setTearCount] = useState(0);
  const footer = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = footer.current;
    const paper = root?.querySelector(".sa-footer-paper");
    if (!root || !paper || typeof IntersectionObserver === "undefined") return;
    root.dataset.tearReady = "true";
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (entry.target === root) root.dataset.footerArrived = "true";
          else root.dataset.paperArrived = "true";
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(root);
    observer.observe(paper);
    return () => {
      observer.disconnect();
      delete root.dataset.tearReady;
      delete root.dataset.paperArrived;
      delete root.dataset.footerArrived;
    };
  }, []);
  const repinned = tearCount % 2 === 1;
  const pinId = useId();
  function replay() {
    setTearCount((value) => value + 1);
  }
  return (
    <footer
      ref={footer}
      className="sa-site-footer"
      data-tone={tone}
      data-repinned={repinned}
      data-replay={tearCount > 0}
    >
      <div className="sa-site-wrap sa-footer-nav">
        <div className="sa-site-footer-brand">
          <BrandLockup inverse />
          <p>{description}</p>
          <div className="sa-footer-utilities">
            <Button
              variant="ghost"
              className="sa-footer-top-action"
              aria-label="Back to top"
              title="Back to top"
              onClick={() => window.scrollTo({ top: 0, behavior: "auto" })}
            >
              <Icon name="arrow" />
            </Button>
          </div>
        </div>
        <div className="sa-site-footer-grid">
          {siteFooterGroups.map((group) => (
            <div key={group.heading}>
              <h3>{group.heading}</h3>
              {group.links.map((item) => (
                <Link key={item.href + item.label} href={item.href}>
                  {item.label}
                </Link>
              ))}
              {group.heading === "About" && (
                <>
                  <Button variant="ghost" onClick={replay}>
                    Replay animation
                  </Button>
                  {preferences}
                </>
              )}
            </div>
          ))}
        </div>
        <div className="sa-site-legal">
          <span>© {year} SalahAxis. All rights reserved.</span>
          <span>
            Calculated guidance is not a substitute for local religious
            authority confirmation.
          </span>
        </div>
      </div>
      <div className="sa-footer-paper">
        <span key={tearCount} className="sa-footer-sheet" aria-hidden="true" />
        <div className="sa-site-wrap">
          <button
            type="button"
            className="sa-footer-pin"
            aria-label="Re-pin decorative paper edge"
            aria-pressed={repinned}
            onClick={replay}
          >
            <svg
              key={tearCount}
              viewBox="0 0 100 132"
              aria-hidden="true"
              data-replay={tearCount > 0}
            >
              <defs>
                <linearGradient id={pinId + "-body"} x1="0" x2="1">
                  <stop stopColor="#8b511b" />
                  <stop offset=".22" stopColor="#c48a34" />
                  <stop offset=".46" stopColor="#ffe1a1" />
                  <stop offset=".68" stopColor="#dba64c" />
                  <stop offset="1" stopColor="#82501c" />
                </linearGradient>
                <radialGradient id={pinId + "-top"} cx=".35" cy=".22" r=".9">
                  <stop stopColor="#fff3bf" />
                  <stop offset=".47" stopColor="#f9cf73" />
                  <stop offset="1" stopColor="#a36923" />
                </radialGradient>
              </defs>
              <path d="M48 86 53 86 50 129Z" fill="#666d65" />
              <path d="M49 91V125" stroke="#e7e9dc" strokeWidth="1.4" />
              <ellipse cx="50" cy="82" rx="28" ry="15" fill="#92591c" />
              <path
                d="M22 72h56v10c0 18-56 18-56 0Z"
                fill={`url(#${pinId}-body)`}
              />
              <ellipse
                cx="50"
                cy="72"
                rx="28"
                ry="14"
                fill={`url(#${pinId}-top)`}
              />
              <path
                d="M34 26H66L61 55Q61 62 70 71 70 80 50 81 30 80 30 71 39 62 39 55Z"
                fill={`url(#${pinId}-body)`}
              />
              <path
                d="M20 19H80V27Q80 42 50 42 20 42 20 27Z"
                fill={`url(#${pinId}-body)`}
              />
              <ellipse
                cx="50"
                cy="19"
                rx="30"
                ry="16"
                fill={`url(#${pinId}-top)`}
                stroke="#e5b45b"
                strokeWidth="1.2"
              />
              <path
                d="M29 14Q41 5 59 10"
                fill="none"
                stroke="#fff0bf"
                strokeLinecap="round"
                strokeWidth="3"
              />
            </svg>
          </button>
          <p className="sa-footer-wordmark" aria-hidden="true">
            <svg viewBox="0 0 240 94" fill="currentColor">
              <path d="M0 86C15 42 90 45 120 0c30 45 105 42 120 86C214 56 157 57 120 17 83 57 26 56 0 86Z" />
              <path d="M124 40a14 14 0 1 0 13 20 12 12 0 0 1-13-20Z" />
            </svg>
            SalahAxis
          </p>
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
  methodologyHref?: string;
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
          methodologyHref && (
            <Link className="sa-faq-method" href={methodologyHref}>
              Explore our methodology <Icon name="arrow" />
            </Link>
          )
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
