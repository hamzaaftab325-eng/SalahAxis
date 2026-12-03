import type { ComponentPropsWithRef, ReactNode } from "react";
import { TextInput, Button } from "./components";

export { SectionHeading, Surface } from "./layouts";

export function DateInput(props: Omit<ComponentPropsWithRef<"input">, "type">) {
  return <TextInput {...props} type="date" />;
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
