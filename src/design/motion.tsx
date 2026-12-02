"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "./components";
import { BrandMark } from "./brand";
import orbit from "./orbit.json";

export function useDesignMotion(
  root: React.RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose = () => {};
    let sequence = 0;
    async function start() {
      const current = ++sequence;
      dispose();
      dispose = () => {};
      if (!enabled || media.matches) return;
      const [{ gsap }, { default: Lenis }] = await Promise.all([
        import("gsap"),
        import("lenis"),
      ]);
      if (current !== sequence || !root.current || media.matches) return;
      const context = gsap.context(() => {
        gsap.fromTo(
          "[data-sa-reveal]",
          { y: 12, opacity: 0.75 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
        );
      }, root.current);
      const lenis = new Lenis({
        autoRaf: true,
        smoothWheel: true,
        syncTouch: false,
        duration: 0.8,
      });
      root.current.dataset.motionReady = "true";
      const element = root.current;
      dispose = () => {
        delete element.dataset.motionReady;
        lenis.destroy();
        context.revert();
      };
    }
    const onChange = () => {
      void start().catch(() => {});
    };
    onChange();
    media.addEventListener("change", onChange);
    return () => {
      sequence++;
      media.removeEventListener("change", onChange);
      dispose();
    };
  }, [root, enabled]);
}

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(callback: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function reducedMotion() {
  return window.matchMedia(motionQuery).matches;
}

export function Orbit({ motion }: { motion: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const reduced = useSyncExternalStore(
    subscribeMotion,
    reducedMotion,
    () => true,
  );
  const allowed = motion && !reduced;
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let active = true;
    let animation: { destroy(): void } | undefined;
    let sequence = 0;
    async function start() {
      const current = ++sequence;
      animation?.destroy();
      animation = undefined;
      if (!motion || !playing || media.matches || !ref.current) return;
      const { default: lottie } = await import("lottie-web");
      if (!active || current !== sequence || media.matches || !ref.current)
        return;
      animation = lottie.loadAnimation({
        container: ref.current,
        renderer: "svg",
        loop: true,
        autoplay: true,
        animationData: JSON.parse(JSON.stringify(orbit)),
        rendererSettings: { preserveAspectRatio: "xMidYMid meet" },
      });
    }
    const onChange = () => {
      void start().catch(() => {});
    };
    onChange();
    media.addEventListener("change", onChange);
    return () => {
      active = false;
      sequence++;
      media.removeEventListener("change", onChange);
      animation?.destroy();
    };
  }, [motion, playing]);
  return (
    <div className="sa-orbit">
      <div className="sa-orbit-art" aria-hidden="true">
        <div className="sa-orbit-ring" />
        <div ref={ref} className="sa-lottie" />
        <BrandMark className="sa-orbit-mark" />
      </div>
      <Button
        type="button"
        variant="subtle"
        aria-pressed={playing && allowed}
        disabled={!allowed}
        onClick={() => setPlaying((value) => !value)}
      >
        {playing && allowed ? "Pause orbit" : "Play orbit"}
      </Button>
    </div>
  );
}
