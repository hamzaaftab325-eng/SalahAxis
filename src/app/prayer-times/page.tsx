import type { Metadata } from "next";
import { PrayerTimes } from "@/prayer-times/prayer-times";
import "@/landing/landing.css";
import "@/prayer-times/prayer-times.css";

const title = "Prayer Times Today & Islamic Salah Timetable | SalahAxis";
const description =
  "Explore daily Islamic prayer times, the next Salah countdown, weekly and monthly timetables, and personalized calculation settings.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/prayer-times" },
  openGraph: {
    title,
    description,
    url: "/prayer-times",
    images: [
      {
        url: "/prayer-times/courtyard.webp",
        width: 438,
        height: 220,
        alt: "Illustrated mosque courtyard at sunset",
      },
    ],
  },
  robots: { index: false, follow: false },
};
export default function PrayerTimesPage() {
  return <PrayerTimes year={new Date().getUTCFullYear()} />;
}
