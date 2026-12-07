import type { Metadata } from "next";
import { QiblaFinder } from "@/qibla-finder/qibla-finder";
import "@/qibla-finder/qibla.css";

export const metadata: Metadata = {
  title: "Qibla Finder — Find Qibla Direction Online | SalahAxis",
  description:
    "Find the Qibla direction from your location, explore the animated true-north compass, and learn how the direction to the Kaaba in Makkah is calculated.",
  alternates: { canonical: "/qibla-finder" },
  robots: { index: false, follow: false },
};

export default function QiblaFinderPage() {
  return <QiblaFinder year={new Date().getUTCFullYear()} />;
}
