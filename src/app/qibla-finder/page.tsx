import type { Metadata } from "next";
import { QiblaFinder } from "@/qibla-finder/qibla-finder";
import "@/qibla-finder/qibla.css";

export const metadata: Metadata = {
  title: "Qibla Finder — Find Your Direction to Makkah | SalahAxis",
  description:
    "Find the calculated Qibla bearing towards the Kaaba using your location, a true-north compass and SalahAxis's native calculation engine.",
  alternates: { canonical: "/qibla-finder" },
  robots: { index: false, follow: false },
};

export default function QiblaFinderPage() {
  return <QiblaFinder year={new Date().getUTCFullYear()} />;
}
