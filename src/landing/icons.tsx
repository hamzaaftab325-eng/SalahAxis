import type { SVGProps } from "react";
import {
  Icon as SharedIcon,
  type IconName as SharedIconName,
} from "@/design/icons";

const detailPaths = {
  dawn: "M2 18h20M5 21h14M8 15a4 4 0 0 1 8 0M12 3v4M4 8l2 2m12 0 2-2M3 14h3m12 0h3",
  afternoon:
    "M2 19h20M4 22h16M7 16a5 5 0 0 1 10 0M12 3v5m-8 2 2 2m12 0 2-2M3 16h2m14 0h2",
  locate:
    "M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM12 2v3m0 14v3M2 12h3m14 0h3",
  convert: "M3 8h16l-4-4m4 4-4 4M21 16H5l4-4m-4 4 4 4",
} as const;

type DetailIconName = keyof typeof detailPaths;
export type IconName = SharedIconName | DetailIconName;

function isDetailIcon(name: IconName): name is DetailIconName {
  return Object.prototype.hasOwnProperty.call(detailPaths, name);
}

export function Icon({
  name,
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName }) {
  if (!isDetailIcon(name)) return <SharedIcon name={name} {...props} />;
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
      <path d={detailPaths[name]} />
    </svg>
  );
}
