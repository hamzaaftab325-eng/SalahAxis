import { Suspense } from "react";
import { Viewer } from "@/home/viewer";
import { Container, Section } from "@/design/layouts";
import { TechnicalShell } from "@/design/technical-shell";
import "@/home/home.css";

export default function ApiViewer() {
  return (
    <TechnicalShell
      activePath="/api-viewer"
      titleId="viewer-title"
      year={new Date().getUTCFullYear()}
    >
      <Container>
        <Section>
          <Suspense
            fallback={<h1 id="viewer-title">Loading API viewer…</h1>}
          >
            <Viewer />
          </Suspense>
        </Section>
      </Container>
    </TechnicalShell>
  );
}
