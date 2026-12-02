import type { Metadata } from "next";
import { Home } from "@/home/home";
import "@/home/home.css";
import "@/home/product.css";

export const metadata: Metadata = {
  title: "SalahAxis | Prayer Times, Qibla Finder & Islamic Calendar",
  description:
    "Find calculated daily prayer times, Qibla direction and Hijri dates. Explore SalahAxis’s independent Islamic calculation tools and developer API.",
};

export default function HomePage() {
  return <Home />;
}
