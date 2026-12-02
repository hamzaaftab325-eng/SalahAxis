"use client";

import type { ComponentPropsWithRef, ReactNode } from "react";

type ButtonVariant = "primary" | "subtle" | "ghost" | "danger";
type ButtonSize = "default" | "large";

function buttonClass(variant: ButtonVariant, size: ButtonSize, extra?: string) {
  return [
    "sa-button",
    "sa-button-" + variant,
    size === "large" ? "sa-button-large" : "",
    extra,
  ]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  variant = "subtle",
  size = "default",
  className,
  type = "button",
  ...props
}: ComponentPropsWithRef<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button
      {...props}
      type={type}
      className={buttonClass(variant, size, className)}
    />
  );
}

export function ButtonLink({
  variant = "primary",
  size = "default",
  className,
  ...props
}: ComponentPropsWithRef<"a"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return <a {...props} className={buttonClass(variant, size, className)} />;
}

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "success" | "warning" | "danger";
  children: ReactNode;
}) {
  return <span className={"sa-chip sa-chip-" + tone}>{children}</span>;
}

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
  return <ButtonLink href={href}>{children}</ButtonLink>;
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

export function TextInput({
  className,
  ...props
}: ComponentPropsWithRef<"input">) {
  return (
    <input
      {...props}
      className={["sa-input", className].filter(Boolean).join(" ")}
    />
  );
}

export function Select({
  className,
  ...props
}: ComponentPropsWithRef<"select">) {
  return (
    <select
      {...props}
      className={["sa-input", className].filter(Boolean).join(" ")}
    />
  );
}

export function Checkbox({
  children,
  ...props
}: Omit<ComponentPropsWithRef<"input">, "type" | "children"> & {
  children: ReactNode;
}) {
  return (
    <label className="sa-check">
      <input {...props} type="checkbox" />
      {children}
    </label>
  );
}

export function Textarea(props: ComponentPropsWithRef<"textarea">) {
  return (
    <textarea
      {...props}
      className={["sa-input", props.className].filter(Boolean).join(" ")}
    />
  );
}

export function Radio({
  children,
  ...props
}: Omit<ComponentPropsWithRef<"input">, "type" | "children"> & {
  children: ReactNode;
}) {
  return (
    <label className="sa-check">
      <input {...props} type="radio" />
      {children}
    </label>
  );
}

export function Slider(props: Omit<ComponentPropsWithRef<"input">, "type">) {
  return (
    <input
      {...props}
      type="range"
      className={["sa-slider", props.className].filter(Boolean).join(" ")}
    />
  );
}

export function LoadingButton({
  busy,
  children,
  disabled,
  ...props
}: ComponentPropsWithRef<"button"> & { busy: boolean }) {
  return (
    <Button
      {...props}
      variant="primary"
      disabled={busy || disabled}
      aria-busy={busy}
    >
      {busy && <span className="sa-spinner" aria-hidden="true" />}
      {children}
    </Button>
  );
}

export function Skeleton({ label }: { label: string }) {
  return (
    <div className="sa-loading-pattern" aria-busy="true">
      <span>{label}</span>
      <div aria-hidden="true" className="sa-skeleton-lines">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
