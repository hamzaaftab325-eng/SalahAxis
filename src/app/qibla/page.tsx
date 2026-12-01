import Link from "next/link";
import { Finder } from "./finder";

export default function QiblaPage() {
  return (
    <main className="foundation">
      <header className="brand">
        <Link href="/">SalahAxis</Link>
      </header>
      <section className="qibla-intro">
        <p className="eyebrow">Independent Qibla engine</p>
        <h1>Find the Qibla</h1>
        <p>Calculate the initial great-circle direction to the Kaaba from your location. This preview uses true north, not a magnetic sensor.</p>
      </section>
      <Finder />
      <footer><Link href="/status">Engineering status</Link> · Calculated bearing, not a certified device compass.</footer>
    </main>
  );
}
