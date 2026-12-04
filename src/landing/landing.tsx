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
import {
  defaultLocation,
  defaultPrayerConventions,
  type Location,
} from "@/product/location";
import { usePrayerDashboard } from "@/landing/dashboard";
import { PrayerPanel } from "./components/prayer-panel";
import { Tools } from "./components/tools";
import { Developers } from "./components/developers";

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
  const [location, setLocation] = useState<Location>(defaultLocation);
  const [method, setMethod] = useState<string>(defaultPrayerConventions.method);
  const [school, setSchool] = useState<string>(defaultPrayerConventions.school);
  const dashboard = usePrayerDashboard(location, method, school);
  return (
    <ProductShell
      className="lp-shell lp-home"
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
        defaultCity={location === defaultLocation}
        method={method}
        setMethod={setMethod}
        school={school}
        setSchool={setSchool}
      />
      <Reveal>
        <StableTools
          data={dashboard.data}
          location={location}
          method={method}
          school={school}
        />
      </Reveal>
      {methodology}
      <Reveal>
        <StableDevelopers />
      </Reveal>
      {faq}
      {closing}
    </ProductShell>
  );
}
