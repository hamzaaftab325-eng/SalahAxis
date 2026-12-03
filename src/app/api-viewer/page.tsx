import { Suspense } from "react";
import { TechnicalShell } from "@/design/technical-shell";
import { Feedback } from "@/design/site-primitives";
import { Viewer } from "@/home/viewer";
import "@/home/home.css";

export default function ApiViewer() {
  return (
    <TechnicalShell activePath="/api-viewer" year={new Date().getUTCFullYear()}>
      <Suspense
        fallback={
          <>
            <h1 id="technical-title" tabIndex={-1}>
              API response viewer
            </h1>
            <Feedback>Loading API viewer…</Feedback>
          </>
        }
      >
        <Viewer />
      </Suspense>
    </TechnicalShell>
  );
}
