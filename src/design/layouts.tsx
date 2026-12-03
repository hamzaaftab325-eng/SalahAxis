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

type HeadingProps = {
  id?: string;
  title: string;
  className?: string;
} & (
  | { label: string; children?: ReactNode; eyebrow?: never }
  | {
      eyebrow: string;
      description?: ReactNode;
      action?: ReactNode;
      label?: never;
    }
);

export function SectionHeading(props: HeadingProps) {
  const studio = props.label !== undefined;
  return (
    <div
      className={[
        studio ? "sa-section-head" : "sa-section-heading",
        props.className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div>
        <p className={studio ? "sa-kicker" : "lp-eyebrow"}>
          {studio ? props.label : props.eyebrow}
        </p>
        <h2 id={props.id}>{props.title}</h2>
        {"description" in props && props.description && (
          <p>{props.description}</p>
        )}
      </div>
      {"children" in props && props.children && <p>{props.children}</p>}
      {"action" in props && props.action}
    </div>
  );
}

type SurfaceProps =
  | (ComponentPropsWithoutRef<"article"> & {
      variant?: "studio";
      tone?: "default" | "quiet" | "brand";
    })
  | {
      variant: "product";
      children: ReactNode;
      className?: string;
    };

export function Surface(props: SurfaceProps) {
  if (props.variant === "product") {
    return (
      <div
        className={["sa-site-card", props.className].filter(Boolean).join(" ")}
      >
        {props.children}
      </div>
    );
  }

  const { variant = "studio", tone = "default", className, ...rest } = props;
  return (
    <article
      {...rest}
      className={[
        variant === "studio" && "sa-surface",
        "sa-surface-" + tone,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
