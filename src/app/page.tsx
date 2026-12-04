import type { Metadata } from "next";
import { Landing } from "@/landing/landing";
import { Hero } from "@/landing/components/hero";
import { Methodology } from "@/landing/components/methodology";
import { Faq } from "@/landing/components/faq";
import { Closing } from "@/landing/components/closing";
import { faq } from "@/landing/content";
import "@/landing/landing.css";

const title = "Prayer Times, Qibla Finder & Islamic Calendar | SalahAxis";
const description =
  "Find daily Islamic prayer times, Qibla direction and calculated Hijri dates. Explore SalahAxis’s independent Islamic calculation tools and developer API.";
const origin = "https://salahaxis.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "SalahAxis",
    type: "website",
    images: [
      {
        url: "/landing/hero-architecture.webp",
        width: 3840,
        height: 1920,
        alt: "Illustrated view of the Kaaba framed by a carved Islamic arch",
      },
    ],
  },
  robots: { index: false, follow: false },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "SalahAxis",
      url: origin,
      logo: origin + "/brand/mark-light.svg",
      description: "Independent Islamic technology for everyday life.",
    },
    {
      "@type": "FAQPage",
      mainEntity: faq.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <Landing
        year={new Date().getUTCFullYear()}
        hero={<Hero />}
        methodology={<Methodology />}
        faq={<Faq />}
        closing={<Closing />}
      />
    </>
  );
}
