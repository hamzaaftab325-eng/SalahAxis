import type { SVGProps } from "react";

export const iconPaths = {
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  sunrise:
    "M2 18h20M5 21h14M7 15a5 5 0 0 1 10 0M12 3v7m-3-4 3-3 3 3M3 11l2 2m14 0 2-2",
  sunset:
    "M2 18h20M5 21h14M7 15a5 5 0 0 1 10 0M12 3v7m-3-3 3 3 3-3M3 11l2 2m14 0 2-2",
  moon: "M20.7 15.5A9 9 0 0 1 8.5 3.3a9 9 0 1 0 12.2 12.2Z",
  mosque:
    "M3 21h18M7 21v-8a5 5 0 0 1 10 0v8M12 8V3m-2 1h2M10 21v-4a2 2 0 0 1 4 0v4M3 21v-8l2-3 2 3m10 0 2-3 2 3v8",
  compass: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM16 8l-2 6-6 2 2-6 6-2Z",
  calendar:
    "M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 9h18M8 2v5m8-5v5M8 13h1m6 0h1m-8 4h1m6 0h1",
  location:
    "M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2",
  book: "M12 6C9 3 5 3 3 4v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-2-1-6-1-9 2Zm0 0v15",
  audio: "M3 10v4m4-7v10m5-14v18m5-14v10m4-7v4",
  code: "m8 6-6 6 6 6m8-12 6 6-6 6m-3-14-2 16",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  chevron: "m9 5 7 7-7 7",
  search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-2 5 6 6",
  check: "m5 12 4 4L19 6",
  close: "m6 6 12 12M18 6 6 18",
  shield: "M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6l-8-3Zm-4 9 3 3 5-6",
  settings: "M4 7h16M4 17h16M8 4v6m8 4v6",
  menu: "M4 6h16M4 12h16M4 18h16",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-8h.01",
  layers: "m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5",
  play: "m8 4 13 8-13 8V4Z",
  pause: "M8 5v14m8-14v14",
} as const;

export type IconName = keyof typeof iconPaths;

export function Icon({
  name,
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg
      {...props}
      className={["sa-icon", props.className].filter(Boolean).join(" ")}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}
