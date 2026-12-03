"use client";

import type { ReactNode } from "react";
import {
  ProductHeader,
  ProductShell,
  SiteFooter,
  SitePreferences,
} from "./site-shell";
import { useSiteMotion, useSiteTheme } from "./site-theme";

export function TechnicalShell({
  activePath,
  titleId,
  year,
  children,
}: {
  activePath: string;
  titleId: string;
  year: number;
  children: ReactNode;
}) {
  const { dark, toggleTheme } = useSiteTheme();
  const { motion } = useSiteMotion();
  return (
    <ProductShell
      className="sa-technical"
      dark={dark}
      motion={motion}
      skipTo={"#" + titleId}
      header={
        <ProductHeader
          activePath={activePath}
          dark={dark}
          toggleTheme={toggleTheme}
        />
      }
      footer={<SiteFooter year={year} preferences={<SitePreferences />} />}
    >
      {children}
    </ProductShell>
  );
}
