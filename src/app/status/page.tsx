import type { Metadata } from "next";
import { TechnicalShell } from "@/design/technical-shell";
import { HealthDashboard } from "./health-dashboard";
import "./status.css";

export const metadata: Metadata = {
  title: "API status | SalahAxis",
  description: "Live engineering health, engine versions and data provenance.",
};

export default function StatusPage() {
  return (
    <TechnicalShell activePath="/status" year={new Date().getUTCFullYear()}>
      <HealthDashboard />
      <p className="status-disclaimer">
        Engineering status, not a religious timetable.
      </p>
    </TechnicalShell>
  );
}
