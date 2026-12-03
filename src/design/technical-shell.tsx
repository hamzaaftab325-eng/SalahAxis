"use client";

import type { ReactNode } from "react";
import {
  ProductHeader,
  ProductShell,
  SiteFooter,
  SitePreferences,
} from "./site-shell";
import { useSiteMotion, useSiteTheme } from "./site-theme";
import "./technical.css";

export function TechnicalShell({
  activePath,
  year,
  children,
}: {
  activePath: string;
  year: number;
  children: ReactNode;
}) {
  const { dark, toggleTheme } = useSiteTheme();
  const { motion } = useSiteMotion();
  return (
    <ProductShell
      className="sa-technical-shell"
      dark={dark}
      motion={motion}
      skipTo="#technical-title"
      header={
        <ProductHeader
          activePath={activePath}
          dark={dark}
          toggleTheme={toggleTheme}
        />
      }
      footer={<SiteFooter year={year} preferences={<SitePreferences />} />}
    >
      <div className="sa-site-wrap sa-technical-content sa-page-section">
        {children}
      </div>
    </ProductShell>
  );
}
