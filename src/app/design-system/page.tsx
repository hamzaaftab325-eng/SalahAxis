import type { Metadata } from "next";
import { Studio } from "@/design/studio";
import "@/design/studio.css";

export const metadata: Metadata = {
  title: "Design system | SalahAxis",
  description:
    "Original SalahAxis identity and accessible component prototypes.",
};

export default function DesignSystem() {
  return <Studio showcase />;
}
