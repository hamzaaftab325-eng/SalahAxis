import type { ComponentPropsWithRef, ReactNode } from "react";
import { TextInput, Button } from "./components";

export function DateInput(props: Omit<ComponentPropsWithRef<"input">, "type">) {
  return <TextInput {...props} type="date" />;
}

export function Surface({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={["sa-site-card", className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
}

export function Feedback({
  tone = "loading",
  children,
  retry,
}: {
  tone?: "loading" | "empty" | "error" | "success";
  children: ReactNode;
  retry?: () => void;
}) {
  return (
    <div className="sa-site-feedback" role="status" data-tone={tone}>
      <p>{children}</p>
      {retry && <Button onClick={retry}>Retry calculation</Button>}
    </div>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={["sa-section-heading", className].filter(Boolean).join(" ")}
    >
      <div>
        <p className="lp-eyebrow">{eyebrow}</p>
        <h2 id={id}>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}
