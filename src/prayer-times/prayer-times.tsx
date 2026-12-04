"use client";

import {
  memo,
  useCallback,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  ProductShell,
  ProductHeader,
  SiteFooter,
  SitePreferences,
} from "@/design/site-shell";
import { useSiteMotion, useSiteTheme } from "@/design/site-theme";
import { Container } from "@/design/layouts";
import {
  decodePlannerDevice,
  readPlannerDevice,
} from "@/product/planner-handoff";
import type { Location } from "@/product/location";
import { parameters, type Settings } from "@/prayer-times/data";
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

type PlannerProps = {
  year: number;
  hero: ReactNode;
  education: ReactNode;
  faq: ReactNode;
  closing: ReactNode;
  initialLocation: Location;
  initialSettings: Settings;
  hijriMonthly: boolean;
};

const subscribe = () => () => {};
const deviceServerSnapshot = () => null;

function DevicePlanner(props: PlannerProps) {
  const stored = useSyncExternalStore(
    subscribe,
    readPlannerDevice,
    deviceServerSnapshot,
  );
  if (stored === null) return props.hero;
  const location = decodePlannerDevice(stored);
  return (
    <PrayerTimes
      {...props}
      initialLocation={location ?? props.initialLocation}
      missingDevice={!location}
    />
  );
}

export function PrayerTimesEntry({
  device,
  ...props
}: PlannerProps & { device: boolean }) {
  return device ? <DevicePlanner {...props} /> : <PrayerTimes {...props} />;
}

function PrayerTimes({
  year,
  hero,
  education,
  faq,
  closing,
  initialLocation,
  initialSettings,
  hijriMonthly,
  missingDevice = false,
}: PlannerProps & { missingDevice?: boolean }) {
  const { dark, toggleTheme } = useSiteTheme();
  const { motion } = useSiteMotion();
  const [location, setLocation] = useState<Location>(initialLocation);
  const [settings, setSettings] = useState<Settings>(initialSettings);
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
        {missingDevice && (
          <p role="status">
            Device location is unavailable in this tab. Choose a city or detect
            your location below. The default location is Islamabad.
          </p>
        )}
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
          hijriMonthly={hijriMonthly}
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
