import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { HealthDashboard } from "./health-dashboard";
import "./status.css";

export const metadata: Metadata = {
  title: "API status | SalahAxis",
  description: "Live engineering health, engine versions and data provenance.",
};

export default function StatusPage() {
  return (
    <main className="status-shell">
      <header className="status-nav">
        <Link className="status-brand" href="/">
          <Image
            src="/brand/logo-compact-light.svg"
            alt="SalahAxis"
            width={184}
            height={35}
            unoptimized
          />
        </Link>
        <nav aria-label="Status navigation">
          <Link href="/">Home</Link>
          <Link href="/data-notices">Data notices</Link>
        </nav>
      </header>
      <HealthDashboard />
      <footer className="status-footer">
        SalahAxis · Independent Islamic calculation infrastructure
        <span>Engineering status, not a religious timetable.</span>
      </footer>
    </main>
  );
}
