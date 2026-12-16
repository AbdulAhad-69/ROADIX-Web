"use client";

import { motion, useScroll, useSpring } from "motion/react";

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-5 right-1.5 bottom-5 z-50 hidden w-[3px] overflow-hidden bg-white/15 lg:block"
    >
      <motion.div
        style={{ scaleY }}
        className="h-full w-full origin-top bg-roadix-red will-change-transform"
      />
    </div>
  );
}
