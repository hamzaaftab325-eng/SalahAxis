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
          Independent prayer, calendar and Qibla engines · Phase 07
        </p>
        <h1 id="main-title">Faith. Time. Precision.</h1>
        <p>
          Independent Islamic calculation infrastructure. The native API
          candidate provides calculated prayer schedules, calendar conversions
          and Qibla bearings, not authority-confirmed religious dates.
        </p>
        <Link className="status-link" href="/status" prefetch={false}>
          View API health <span aria-hidden="true">↗</span>
        </Link>
        <p><Link className="status-link" href="/qibla" prefetch={false}>Open Qibla finder <span aria-hidden="true">↗</span></Link></p>
      </section>
      <CalendarNotice />
      <footer>
        Engineering preview · Not a prayer schedule or confirmed religious
        calendar. <Link href="/data-notices">Data notices</Link>
      </footer>
    </main>
  );
}
