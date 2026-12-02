import type { Metadata } from "next";
import { Landing } from "@/landing/landing";
import "@/landing/landing.css";

export const metadata: Metadata = {
  title: "Prayer Times, Qibla Finder & Islamic Calendar | SalahAxis",
  description:
    "Find daily Islamic prayer times, Qibla direction and calculated Hijri dates. Explore SalahAxis’s independent Islamic calculation tools and developer API.",
  robots: { index: false, follow: false },
};

export default function HomePage() {
  return <Landing year={new Date().getUTCFullYear()} />;
}
