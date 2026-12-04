import type { Metadata } from "next";
import { defaultLocation } from "@/product/location";
import { decodePlannerLocation } from "@/product/planner-handoff";
import { defaults, validSettings } from "@/prayer-times/data";
import { PrayerTimesEntry } from "@/prayer-times/prayer-times";
import { Hero } from "@/prayer-times/components/hero";
import { Education } from "@/prayer-times/components/education";
import { Faq } from "@/prayer-times/components/faq";
import { Closing } from "@/prayer-times/components/closing";
import "@/prayer-times/prayer-times.css";

const title = "Prayer Times Today & Islamic Salah Timetable | SalahAxis";
const description =
  "Find today’s Islamic prayer times for your location, track the next Salah countdown, customize calculation methods and download your daily or monthly timetable.";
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
        width: 1648,
        height: 927,
        alt: "Illustrated Madinah mosque courtyard framed by an arch",
      },
    ],
  },
  robots: { index: false, follow: false },
};
export default async function PrayerTimesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const get = (key: string) =>
    typeof params[key] === "string" ? params[key] : undefined;
  const requested = {
    ...defaults,
    method: get("method") ?? defaults.method,
    school: get("school") ?? defaults.school,
  };
  const location = decodePlannerLocation(
    get("city"),
    get("country"),
    get("cityId"),
  );
  const device = get("location") === "device" && !location;
  return (
    <PrayerTimesEntry
      key={JSON.stringify([
        location,
        device,
        requested.method,
        requested.school,
        get("view"),
      ])}
      initialLocation={location ?? defaultLocation}
      initialSettings={validSettings(requested) ? requested : defaults}
      device={device}
      hijriMonthly={get("view") === "hijri-monthly"}
      year={new Date().getUTCFullYear()}
      hero={<Hero />}
      education={<Education />}
      faq={<Faq />}
      closing={<Closing />}
    />
  );
}
