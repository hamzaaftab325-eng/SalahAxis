import type { Metadata } from "next";
import { Container, Section } from "@/design/layouts";
import { TechnicalShell } from "@/design/technical-shell";
import { HealthDashboard } from "./health-dashboard";
import "./status.css";

export const metadata: Metadata = {
  title: "API status | SalahAxis",
  description: "Live engineering health, engine versions and data provenance.",
};

export default function StatusPage() {
  return (
    <TechnicalShell
      activePath="/status"
      titleId="status-title"
      year={new Date().getUTCFullYear()}
    >
      <Container>
        <Section className="status-dashboard">
          <HealthDashboard />
        </Section>
      </Container>
    </TechnicalShell>
  );
}
