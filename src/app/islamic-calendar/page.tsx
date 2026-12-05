import type { Metadata } from "next";
import { IslamicCalendar } from "@/islamic-calendar/islamic-calendar";
import "@/islamic-calendar/calendar.css";

export const metadata: Metadata = {
  title: "Islamic Calendar & Hijri Date Converter | SalahAxis",
  description:
    "Explore calculated Hijri months, Gregorian dates and Islamic events with the SalahAxis native calendar and date converter.",
  alternates: { canonical: "/islamic-calendar" },
  robots: { index: false, follow: false },
};

export default function IslamicCalendarPage() {
  return <IslamicCalendar year={new Date().getUTCFullYear()} />;
}
