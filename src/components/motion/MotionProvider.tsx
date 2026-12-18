"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";
import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import { ToastProvider } from "@/components/ui/toast";

interface ScrollToOptions {
  offset?: number;
  duration?: number;
}

interface SmoothScrollContextValue {
  scrollToTarget: (
    target: string | number | HTMLElement,
    options?: ScrollToOptions,
  ) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollToTarget: (target, options) => {
    if (typeof window === "undefined") return;
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
      return;
    }
    const el =
      typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
    if (!el) return;
    const top =
      el.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0);
    window.scrollTo({ top, behavior: "smooth" });
  },
});

export function useSmoothScroll(): SmoothScrollContextValue {
  return useContext(SmoothScrollContext);
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopQuery = window.matchMedia(
      "(min-width: 1024px) and (pointer: fine)",
    );

    let rafId = 0;

    const destroyLenis = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };

    const syncLenis = () => {
      if (motionQuery.matches || !desktopQuery.matches) {
        destroyLenis();
        return;
      }
      if (lenisRef.current) return;

      const lenis = new Lenis({
        lerp: 0.14,
        smoothWheel: true,
        wheelMultiplier: 1.0,
        anchors: true,
      });
      lenisRef.current = lenis;

      const raf = (time: number) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    };

    syncLenis();
    motionQuery.addEventListener("change", syncLenis);
    desktopQuery.addEventListener("change", syncLenis);

    return () => {
      motionQuery.removeEventListener("change", syncLenis);
      desktopQuery.removeEventListener("change", syncLenis);
      destroyLenis();
    };
  }, []);

  const scrollToTarget = useCallback(
    (target: string | number | HTMLElement, options?: ScrollToOptions) => {
      if (typeof window === "undefined") return;

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (lenisRef.current && !reduced) {
        lenisRef.current.scrollTo(target, {
          offset: options?.offset ?? 0,
          duration: options?.duration ?? 1.0,
        });
        return;
      }

      if (typeof target === "number") {
        window.scrollTo({
          top: target,
          behavior: reduced ? "auto" : "smooth",
        });
        return;
      }

      const el =
        typeof target === "string"
          ? document.querySelector<HTMLElement>(target)
          : target;
      if (!el) return;

      const top =
        el.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0);
      window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    },
    [],
  );

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollContext.Provider value={{ scrollToTarget }}>
        <ToastProvider>{children}</ToastProvider>
      </SmoothScrollContext.Provider>
    </MotionConfig>
  );
}
