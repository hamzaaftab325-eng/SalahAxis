"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

export function Reveal({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        if (!media.matches && node.closest('[data-motion="on"]')) {
          node.dataset.arrived = "true";
        }
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={root} className="sa-reveal">
      {children}
    </div>
  );
}

export function Stagger({ children }: { children: ReactNode }) {
  return (
    <Reveal>
      <div className="sa-stagger">{children}</div>
    </Reveal>
  );
}
