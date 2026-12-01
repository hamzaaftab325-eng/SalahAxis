import { CalendarNotice } from "@/components/calendar-notice";
import Link from "next/link";

export default function Home() {
  return (
    <main className="foundation">
      <header className="brand">
        <span className="brand-mark" aria-hidden="true">
          ✦
        </span>{" "}
        SalahAxis
      </header>
      <section className="intro" aria-labelledby="main-title">
        <p className="eyebrow">
          Independent prayer, geography and calendar engines · Phase 05
        </p>
        <h1 id="main-title">Faith. Time. Precision.</h1>
        <p>
          Independent Islamic calculation infrastructure, under development.
          Prayer schedules and calendar calculations will be available only
          after their accuracy and source validation gates pass.
        </p>
        <Link className="status-link" href="/status" prefetch={false}>
          View API health <span aria-hidden="true">↗</span>
        </Link>
      </section>
      <CalendarNotice />
      <footer>
        Foundation preview · Not a prayer schedule or confirmed religious
        calendar. <Link href="/data-notices">Data notices</Link>
      </footer>
    </main>
  );
}
