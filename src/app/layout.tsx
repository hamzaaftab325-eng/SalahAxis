import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/manrope";
import "@fontsource-variable/noto-sans-arabic";
import "./globals.css";
import "@/design/foundation.css";
import { themeBootstrap } from "@/design/theme-bootstrap";

export const metadata: Metadata = {
  title: "SalahAxis | Faith. Time. Precision.",
  description:
    "Independent Islamic calculation infrastructure and design-system preview.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
