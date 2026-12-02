"use client";

import { useId } from "react";

export type FaqDrawerItem = {
  q: string;
  a: string;
  tab: string;
};

export type FaqDrawerProps = {
  items: readonly FaqDrawerItem[];
  label: string;
  title: string;
  lead: string;
  drawer: string;
  open?: number;
  single?: boolean;
  askNote: string;
  askLabel: string;
  askHref: string;
};

function safeHref(value: string) {
  return /^(?:https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(value)
    ? value
    : "#about";
}

/** Native, server-rendered index-card disclosures; adapted to SalahAxis. */
export function FaqDrawer({
  items,
  label,
  title,
  lead,
  drawer,
  open = 1,
  single = true,
  askNote,
  askLabel,
  askHref,
}: FaqDrawerProps) {
  const id = useId();
  return (
    <section id="faq" className="lp-wrap lp-section fq" aria-labelledby={id}>
      <header className="fq-head">
        <p className="lp-eyebrow">{label}</p>
        <h2 id={id}>{title}</h2>
        <p className="fq-lead">{lead}</p>
      </header>
      <div className="fq-cabinet">
        <div className="fq-drawer">
          <div className="fq-tray">
            {items.map((item, index) => (
              <details
                className="fq-card"
                key={item.q}
                name={single ? id : undefined}
                open={open === index + 1}
              >
                <summary className="fq-edge">
                  <span className="fq-tab" aria-hidden="true">
                    {item.tab}
                  </span>
                  <span className="fq-no" aria-hidden="true">
                    Q.{String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="fq-q">{item.q}</span>
                  <span className="fq-mark" aria-hidden="true" />
                </summary>
                <div className="fq-face">
                  <p>{item.a}</p>
                  <p className="fq-filed" aria-hidden="true">
                    Filed under {item.tab}
                  </p>
                </div>
              </details>
            ))}
          </div>
          <div className="fq-front" aria-hidden="true">
            <span className="fq-holder">{drawer}</span>
            <span className="fq-pull" />
          </div>
        </div>
        <div className="fq-ask">
          <p>{askNote}</p>
          <a className="fq-key" href={safeHref(askHref)}>
            {askLabel}
          </a>
        </div>
      </div>
    </section>
  );
}

export default FaqDrawer;
