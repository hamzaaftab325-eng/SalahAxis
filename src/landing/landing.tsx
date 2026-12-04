"use client";

import { memo, useState, type ReactNode } from "react";
import {
  ProductShell,
  ProductHeader,
  SiteFooter,
  SitePreferences,
} from "@/design/site-shell";
import { useSiteMotion, useSiteTheme } from "@/design/site-theme";
import { Reveal } from "@/design/reveal";
import type { Location } from "@/product/location";
import { usePrayerDashboard } from "@/landing/dashboard";
import { PrayerPanel } from "./components/prayer-panel";
import { Tools } from "./components/tools";
import { Developers } from "./components/developers";

const initialLocation: Location = {
  kind: "city",
  city: "Islamabad",
  country: "PK",
};

const StableHeader = memo(ProductHeader);
const StableFooter = memo(SiteFooter);
const StableTools = memo(Tools);
const StableDevelopers = memo(Developers);
const footerPreferences = <SitePreferences />;

export function Landing({
  year,
  hero,
  methodology,
  faq,
  closing,
}: {
  year: number;
  hero: ReactNode;
  methodology: ReactNode;
  faq: ReactNode;
  closing: ReactNode;
}) {
  const { dark, toggleTheme } = useSiteTheme();
  const { motion } = useSiteMotion();
  const [location, setLocation] = useState<Location>(initialLocation);
  const [method, setMethod] = useState("3");
  const [school, setSchool] = useState("0");
  const dashboard = usePrayerDashboard(location, method, school);
  return (
    <ProductShell
      className="lp-shell"
      dark={dark}
      motion={motion}
      skipTo="#lp-title"
      header={
        <StableHeader activePath="/" dark={dark} toggleTheme={toggleTheme} />
      }
      footer={
        <StableFooter
          year={dashboard.now ? new Date(dashboard.now).getUTCFullYear() : year}
          preferences={footerPreferences}
        />
      }
    >
      {hero}
      <PrayerPanel
        {...dashboard}
        location={location}
        setLocation={setLocation}
        method={method}
        setMethod={setMethod}
        school={school}
        setSchool={setSchool}
      />
      <Reveal>
        <StableTools data={dashboard.data} />
      </Reveal>
      {methodology}
      <Reveal>
        <StableDevelopers data={dashboard.data} />
      </Reveal>
      {faq}
      {closing}
    </ProductShell>
  );
}
