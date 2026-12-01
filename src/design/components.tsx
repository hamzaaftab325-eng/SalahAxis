"use client";

import type { ReactNode } from "react";

export function PreviewCard({
  title,
  children,
  id,
}: {
  title: string;
  children: ReactNode;
  id: string;
}) {
  return (
    <article
      className="sa-card sa-content-preview"
      id={id}
      aria-labelledby={id + "-title"}
    >
      <h3 id={id + "-title"}>{title}</h3>
      {children}
    </article>
  );
}

export function PreviewLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a className="sa-button sa-button-primary" href={href}>
      {children}
    </a>
  );
}

export function Field({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <div className="sa-field">
      <label className="sa-label" htmlFor={id}>
        {label}
      </label>
      {children}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className="sa-switch"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
    >
      <span>{children}</span>
      <span className="sa-switch-track" aria-hidden="true" />
    </button>
  );
}
