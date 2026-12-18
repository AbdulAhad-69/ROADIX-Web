"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";

export function ScrollProgressBar() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothScaleY = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-6 right-1.5 bottom-6 z-50 hidden w-1 overflow-hidden rounded-full bg-white/15 lg:block"
    >
      <motion.div
        style={{ scaleY: prefersReducedMotion ? scrollYProgress : smoothScaleY }}
        className="h-full w-full origin-top rounded-full bg-roadix-red will-change-transform"
      />
    </div>
  );
}
