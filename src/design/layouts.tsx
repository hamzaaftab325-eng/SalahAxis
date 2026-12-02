import type { ComponentPropsWithoutRef, ReactNode } from "react";

type Space = "compact" | "normal" | "relaxed";

export function Stack({
  gap = "normal",
  className,
  ...props
}: ComponentPropsWithoutRef<"div"> & { gap?: Space }) {
  return (
    <div
      {...props}
      className={["sa-stack", "sa-gap-" + gap, className]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

export function Grid({
  columns = 2,
  className,
  ...props
}: ComponentPropsWithoutRef<"div"> & { columns?: 2 | 3 | 4 }) {
  return (
    <div
      {...props}
      className={["sa-grid", "sa-grid-" + columns, className]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

export function SectionHeading({
  id,
  label,
  title,
  children,
}: {
  id: string;
  label: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="sa-section-head">
      <div>
        <p className="sa-kicker">{label}</p>
        <h2 id={id}>{title}</h2>
      </div>
      {children && <p>{children}</p>}
    </div>
  );
}

export function Surface({
  tone = "default",
  className,
  ...props
}: ComponentPropsWithoutRef<"article"> & {
  tone?: "default" | "quiet" | "brand";
}) {
  return (
    <article
      {...props}
      className={["sa-surface", "sa-surface-" + tone, className]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
