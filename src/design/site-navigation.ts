export type SiteLink = { label: string; href: string };
export type SiteNavItem = SiteLink & {
  children?: readonly SiteLink[];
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

export const plannerNavigation: readonly SiteNavItem[] = [
  siteLinks.home,
  { ...siteLinks.planner, label: "Prayer Times" },
  siteLinks.qibla,
  { ...siteLinks.api, label: "Developers" },
  siteLinks.about,
];

function homeHref(link: SiteLink): SiteLink {
  return {
    ...link,
    href: link.href.startsWith("/#") ? link.href.slice(1) : link.href,
  };
}

export const homeNavigation: readonly SiteNavItem[] = [
  { ...siteLinks.home, href: "#top", current: true },
  {
    ...siteLinks.planner,
    label: "Prayer Times",
    children: [
      siteLinks.planner,
      homeHref(siteLinks.today),
      homeHref(siteLinks.solar),
    ],
  },
  homeHref(siteLinks.qibla),
  {
    ...homeHref(siteLinks.developers),
    label: "Developers",
    children: [
      homeHref(siteLinks.developers),
      siteLinks.api,
      siteLinks.status,
      siteLinks.notices,
    ],
  },
  homeHref(siteLinks.about),
];

export const homeResources: readonly SiteLink[] = [
  { label: "Home", href: "#top" },
  { label: "Prayer Times", href: "#prayer-times" },
  homeHref(siteLinks.qibla),
  { label: "Developers", href: "#developers" },
  homeHref(siteLinks.about),
  homeHref(siteLinks.solar),
  siteLinks.hijri,
  siteLinks.api,
  siteLinks.status,
  siteLinks.notices,
];

export const siteFooterGroups = [
  {
    heading: "Islamic Tools",
    links: [
      { ...siteLinks.planner, label: "Prayer Times" },
      siteLinks.qibla,
      siteLinks.hijri,
      siteLinks.solar,
    ],
  },
  { heading: "Developers", links: [siteLinks.api, siteLinks.status] },
  {
    heading: "About SalahAxis",
    links: [
      { ...siteLinks.about, label: "About Us" },
      { label: "Calculation Methodology", href: "/prayer-times#methodology" },
      siteLinks.notices,
      siteLinks.design,
    ],
  },
];
