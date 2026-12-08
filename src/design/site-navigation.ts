import type { IconName } from "./icons";

export type SiteLink = { label: string; href: string };
export type SiteNavEntry = SiteLink & {
  description: string;
  icon: IconName;
  image?: string;
};
export type SiteNavItem = SiteLink & {
  children?: readonly SiteNavEntry[];
  sectionLabel?: string;
  current?: boolean;
};

export const siteLinks = {
  home: { label: "Home", href: "/" },
  planner: { label: "Prayer Times planner", href: "/prayer-times" },
  today: { label: "Today's prayer times", href: "/#prayer-times" },
  qibla: { label: "Qibla Finder", href: "/qibla-finder" },
  solar: { label: "Solar Journey", href: "/#solar" },
  hijri: { label: "Hijri prayer timetable", href: "/prayer-times#timetable" },
  calendar: { label: "Islamic Calendar", href: "/islamic-calendar" },
  converter: { label: "Hijri Date Converter", href: "/hijri-converter" },
  names: { label: "99 Names of Allah", href: "/99-names-of-allah" },
  developers: { label: "Developer platform", href: "/#developers" },
  api: { label: "API Explorer", href: "/api-viewer" },
  status: { label: "Service Status", href: "/status" },
  notices: { label: "Data and Licensing Notices", href: "/data-notices" },
  about: { label: "About", href: "/#about" },
  design: { label: "Design System", href: "/design-system" },
} satisfies Record<string, SiteLink>;

const tools: readonly SiteNavEntry[] = [
  {
    ...siteLinks.planner,
    label: "Prayer Times",
    description: "Plan daily and monthly prayers",
    icon: "clock",
    image: "/landing/hero-architecture.webp",
  },
  {
    ...siteLinks.qibla,
    description: "Find the direction of the Kaaba",
    icon: "compass",
    image: "/landing/qibla-art.webp",
  },
  {
    ...siteLinks.solar,
    description: "Explore the sun and daylight",
    icon: "sun",
    image: "/landing/solar-art.webp",
  },
  {
    ...siteLinks.hijri,
    label: "Hijri timetable",
    description: "Calculated Hijri prayer dates",
    icon: "calendar",
  },
  {
    ...siteLinks.calendar,
    description: "Explore Hijri months and convert dates",
    icon: "calendar",
    image: "/islamic-calendar/lunar.svg",
  },
  {
    ...siteLinks.converter,
    description: "Convert Gregorian and Hijri civil dates",
    icon: "calendar",
    image: "/hijri-converter/lunar-cycle.avif",
  },
  {
    ...siteLinks.names,
    description: "Asma ul Husna learning and content review status",
    icon: "book",
  },
  {
    ...siteLinks.today,
    label: "Today's prayers",
    description: "Your local daily schedule",
    icon: "clock",
  },
  {
    label: "All Islamic tools",
    href: "/#tools",
    description: "Discover the platform",
    icon: "layers",
  },
];

const developers: readonly SiteNavEntry[] = [
  {
    ...siteLinks.api,
    description: "Explore native calculation endpoints",
    icon: "code",
  },
  {
    ...siteLinks.status,
    description: "Service information and availability",
    icon: "info",
  },
  {
    ...siteLinks.developers,
    description: "Independent calculation infrastructure",
    icon: "layers",
  },
  {
    ...siteLinks.notices,
    description: "Sources and licensing notices",
    icon: "book",
  },
];

const help: readonly SiteNavEntry[] = [
  {
    label: "Our methodology",
    href: "/prayer-times#methodology",
    description: "Understand the calculation approach",
    icon: "shield",
  },
  {
    ...siteLinks.about,
    label: "About SalahAxis",
    description: "Our mission and principles",
    icon: "book",
    image: "/landing/trust-art.webp",
  },
  {
    label: "Frequently asked questions",
    href: "/#faq",
    description: "Answers about daily practice",
    icon: "info",
  },
  {
    ...siteLinks.design,
    description: "Explore our shared visual foundation",
    icon: "layers",
  },
];

export const siteNavigation: readonly SiteNavItem[] = [
  siteLinks.home,
  {
    ...siteLinks.planner,
    label: "Tools",
    sectionLabel: "Islamic tools",
    children: tools,
  },
  {
    ...siteLinks.developers,
    label: "For developers",
    sectionLabel: "Developer resources",
    children: developers,
  },
  {
    ...siteLinks.about,
    label: "About & help",
    sectionLabel: "About & help",
    children: help,
  },
];

export const plannerNavigation = siteNavigation;
export const homeNavigation = siteNavigation;

export const homeResources: readonly SiteLink[] = [
  siteLinks.home,
  ...tools,
  ...developers,
  ...help,
];

export const siteFooterGroups = [
  {
    heading: "Tools",
    links: [
      { ...siteLinks.planner, label: "Prayer Times" },
      siteLinks.qibla,
      siteLinks.hijri,
      siteLinks.calendar,
      siteLinks.converter,
      siteLinks.names,
      siteLinks.solar,
    ],
  },
  {
    heading: "Developers",
    links: [siteLinks.api, siteLinks.status, siteLinks.developers],
  },
  {
    heading: "Resources",
    links: [
      { label: "Calculation Methodology", href: "/prayer-times#methodology" },
      { label: "FAQ", href: "/#faq" },
      siteLinks.notices,
    ],
  },
  {
    heading: "About",
    links: [{ ...siteLinks.about, label: "Our Mission" }, siteLinks.design],
  },
];
