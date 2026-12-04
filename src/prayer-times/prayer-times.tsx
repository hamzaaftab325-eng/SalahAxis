"use client";

import { memo, useCallback, useState, type ReactNode } from "react";
import {
  ProductShell,
  ProductHeader,
  SiteFooter,
  SitePreferences,
} from "@/design/site-shell";
import { useSiteMotion, useSiteTheme } from "@/design/site-theme";
import { Container } from "@/design/layouts";
import type { Location } from "@/product/location";
import {
  defaults,
  initialLocation,
  parameters,
  type Settings,
} from "@/prayer-times/data";
import { useSnapshot } from "./use-snapshot";
import { Timetable } from "./components/timetable";
import { Preferences } from "./components/preferences";
import { AdditionalEvents } from "./components/additional-events";

import { DailySchedule } from "./components/daily-schedule";
import { SolarJourney } from "./components/solar-journey";
import { Methodology } from "./components/methodology";
import { Tools } from "./components/tools";

const StableSolarJourney = memo(SolarJourney);
const StableMethodology = memo(Methodology);
const StableTools = memo(Tools);
const StableAdditionalEvents = memo(AdditionalEvents);
const StableHeader = memo(ProductHeader);
const StableFooter = memo(SiteFooter);
const StablePreferences = memo(Preferences);
const StableTimetable = memo(Timetable);
const footerPreferences = <SitePreferences />;

export function PrayerTimes({
  year,
  hero,
  education,
  faq,
  closing,
}: {
  year: number;
  hero: ReactNode;
  education: ReactNode;
  faq: ReactNode;
  closing: ReactNode;
}) {
  const { dark, toggleTheme } = useSiteTheme();
  const { motion } = useSiteMotion();
  const [location, setLocation] = useState<Location>(initialLocation);
  const [settings, setSettings] = useState<Settings>(defaults);
  const { data, now, query, requestKey, error, refresh } = useSnapshot(
    location,
    settings,
  );
  const changeLocation = useCallback(
    (value: Location) => {
      refresh();
      setLocation(value);
    },
    [refresh],
  );
  const changeSettings = useCallback(
    (value: Settings) => {
      if (parameters(location, value) !== query) refresh();
      setSettings(value);
    },
    [location, query, refresh],
  );
  return (
    <ProductShell
      className="lp-shell pt-shell"
      dark={dark}
      motion={motion}
      skipTo="#pt-title"
      header={
        <StableHeader
          activePath="/prayer-times"
          dark={dark}
          toggleTheme={toggleTheme}
        />
      }
      footer={<StableFooter year={year} preferences={footerPreferences} />}
    >
      {hero}
      <Container className="pt-main">
        <DailySchedule
          data={data}
          now={now}
          settings={settings}
          location={location}
          error={error}
          refresh={refresh}
          changeLocation={changeLocation}
        />
        <StablePreferences settings={settings} onApply={changeSettings} />
        <StableSolarJourney data={data} clock={settings.clock} />
        <StableTimetable
          data={data}
          location={location}
          settings={settings}
          query={query}
          requestKey={requestKey}
          calculationError={error}
          retryCalculation={refresh}
        />
        {education}
        <StableAdditionalEvents data={data} settings={settings} />
        <StableMethodology data={data} settings={settings} />
        <StableTools data={data} settings={settings} />
      </Container>
      {faq}
      {closing}
    </ProductShell>
  );
}
