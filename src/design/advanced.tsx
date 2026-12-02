"use client";

import { useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Button } from "./components";
import { Icon } from "./icons";

export function Dialog({
  title,
  trigger,
  children,
  onConfirm,
}: {
  title: string;
  trigger: string;
  children: ReactNode;
  onConfirm: () => void;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const close = () => dialog.current?.close();
  return (
    <>
      <Button
        ref={opener}
        onClick={() => {
          if (!dialog.current) return;
          dialog.current.returnValue = "";
          dialog.current.showModal();
        }}
      >
        {trigger}
      </Button>
      <dialog
        ref={dialog}
        className="sa-dialog"
        aria-labelledby={id}
        onClose={(event) => {
          if (event.currentTarget.returnValue === "confirm") onConfirm();
          opener.current?.focus({ preventScroll: true });
        }}
      >
        <div className="sa-card-heading">
          <h3 id={id}>{title}</h3>
          <Button
            className="sa-icon-button"
            aria-label="Close dialog"
            onClick={close}
          >
            <Icon name="close" />
          </Button>
        </div>
        <form method="dialog" className="sa-stack sa-gap-normal">
          {children}
          <Button type="submit" value="confirm" variant="primary">
            Confirm specimen
          </Button>
          <Button type="submit" value="cancel">
            Cancel specimen
          </Button>
        </form>
      </dialog>
    </>
  );
}

export function Tabs({
  label,
  items,
}: {
  label: string;
  items: readonly { id: string; label: string; content: ReactNode }[];
}) {
  const base = useId();
  const [selected, setSelected] = useState(items[0]?.id ?? "");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div className="sa-tabs">
      <div className="sa-tab-list" role="tablist" aria-label={label}>
        {items.map((item, index) => (
          <button
            type="button"
            key={item.id}
            ref={(element) => {
              refs.current[index] = element;
            }}
            id={base + "-tab-" + item.id}
            role="tab"
            aria-selected={selected === item.id}
            aria-controls={base + "-panel-" + item.id}
            tabIndex={selected === item.id ? 0 : -1}
            onClick={() => setSelected(item.id)}
            onKeyDown={(event) => {
              const rtl =
                getComputedStyle(event.currentTarget).direction === "rtl";
              const direction = rtl ? -1 : 1;
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? items.length - 1
                    : event.key === "ArrowRight"
                      ? (index + direction + items.length) % items.length
                      : event.key === "ArrowLeft"
                        ? (index - direction + items.length) % items.length
                        : -1;
              const target = items[next];
              if (!target) return;
              event.preventDefault();
              setSelected(target.id);
              refs.current[next]?.focus();
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item) => (
        <div
          className="sa-tab-panel"
          key={item.id}
          id={base + "-panel-" + item.id}
          role="tabpanel"
          aria-labelledby={base + "-tab-" + item.id}
          hidden={selected !== item.id}
          tabIndex={0}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}

export function Accordion({
  items,
}: {
  items: readonly { id: string; title: string; content: ReactNode }[];
}) {
  return (
    <div className="sa-accordion">
      {items.map((item) => (
        <details key={item.id} className="sa-disclosure">
          <summary>
            {item.title} <Icon name="chevron" />
          </summary>
          <div className="sa-accordion-content">{item.content}</div>
        </details>
      ))}
    </div>
  );
}

export function Notice({
  tone = "neutral",
  title,
  children,
}: {
  tone?: "neutral" | "success" | "warning" | "danger";
  title: string;
  children: ReactNode;
}) {
  return (
    <div className={"sa-notice sa-notice-" + tone}>
      <Icon name={tone === "success" ? "check" : "info"} />
      <div>
        <strong>{title}</strong>
        <div>{children}</div>
      </div>
    </div>
  );
}
