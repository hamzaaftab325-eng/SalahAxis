import type { Metadata } from "next";
import { HijriConverter } from "@/hijri-converter/hijri-converter";
import "@/hijri-converter/hijri.css";

export const metadata: Metadata = {
  title: "Hijri Date Converter | SalahAxis",
  description:
    "Convert Gregorian and Hijri civil dates with SalahAxis native calendar methods. Explore calculated dates and their limitations.",
  alternates: { canonical: "/hijri-converter" },
  robots: { index: false, follow: false },
};

export default function HijriConverterPage() {
  return <HijriConverter year={new Date().getUTCFullYear()} />;
}
