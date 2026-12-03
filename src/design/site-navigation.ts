export type SiteLink = { label: string; href: string };
export type SiteNavItem = SiteLink & {
  children?: readonly SiteLink[];
  feature?: SiteLink & { image: string; description: string };
  current?: boolean;
};

export const siteLinks = {
  home: { label: "Home", href: "/" },
  planner: { label: "Prayer Times planner", href: "/prayer-times" },
  today: { label: "Today's prayer times", href: "/#prayer-times" },
  qibla: { label: "Qibla Finder", href: "/#qibla" },
  solar: { label: "Solar Journey", href: "/#solar" },
  hijri: { label: "Hijri prayer timetable", href: "/prayer-times#timetable" },
  developers: { label: "Developer platform", href: "/#developers" },
  api: { label: "API Explorer", href: "/api-viewer" },
  status: { label: "Service Status", href: "/status" },
  notices: { label: "Data and Licensing Notices", href: "/data-notices" },
  about: { label: "About", href: "/#about" },
  design: { label: "Design System", href: "/design-system" },
} satisfies Record<string, SiteLink>;

export const siteNavigation: readonly SiteNavItem[] = [
  siteLinks.home,
  {
    ...siteLinks.planner,
    label: "Prayer Times",
    children: [
      siteLinks.planner,
      siteLinks.today,
      siteLinks.solar,
      siteLinks.hijri,
      { label: "Explore all tools", href: "/#tools" },
    ],
    feature: {
      label: "Plan your day",
      href: "/prayer-times#today",
      image: "/prayer-times/courtyard.webp",
      description: "Your daily prayers and the rhythm of the sun.",
    },
  },
  siteLinks.qibla,
  {
    ...siteLinks.developers,
    label: "Developers",
    children: [
      siteLinks.developers,
      siteLinks.api,
      siteLinks.status,
      siteLinks.notices,
    ],
    feature: {
      label: "Independent by design",
      href: "/#developers",
      image: "/landing/trust-art.webp",
      description: "Explore our native calculation infrastructure.",
    },
  },
  siteLinks.about,
];

export const plannerNavigation = siteNavigation;
export const homeNavigation = siteNavigation;

export const homeResources: readonly SiteLink[] = [
  siteLinks.home,
  { label: "Prayer Times", href: "/prayer-times" },
  siteLinks.today,
  siteLinks.qibla,
  { label: "Developers", href: "/#developers" },
  siteLinks.about,
  siteLinks.solar,
  siteLinks.hijri,
  siteLinks.api,
  siteLinks.status,
  siteLinks.notices,
];

export const siteFooterGroups = [
  {
    heading: "Tools",
    links: [
      { ...siteLinks.planner, label: "Prayer Times" },
      siteLinks.qibla,
      siteLinks.hijri,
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
