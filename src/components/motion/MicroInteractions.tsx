"use client";

import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ROADIX_EASE } from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Rolling vertical number transition for clock digits, BDT totals, and step counters.
 * Falls back cleanly to static text when prefers-reduced-motion is active.
 */
export function OdometerText({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();

  if (reducedMotion) {
    return <span className={cn("tabular-nums", className)}>{value}</span>;
  }

  return (
    <span className={cn("inline-flex items-baseline tabular-nums", className)}>
      {Array.from(value).map((char, index) => {
        const isDigit = /\d/.test(char);
        if (!isDigit) {
          return (
            <span key={`sep-${index}`} className="inline-block whitespace-pre">
              {char}
            </span>
          );
        }

        return (
          <span
            key={`slot-${index}`}
            className="relative inline-block h-[1.25em] overflow-hidden align-baseline"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={`${index}-${char}`}
                initial={{ y: "65%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-65%", opacity: 0 }}
                transition={{ duration: 0.22, ease: ROADIX_EASE }}
                className="inline-block will-change-transform"
              >
                {char}
              </motion.span>
            </AnimatePresence>
          </span>
        );
      })}
    </span>
  );
}

/**
 * Crisp animated SVG checkmark stroke draw (1.75px stroke).
 */
export function AnimatedCheckmark({
  className,
  strokeWidth = 2.4,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn("h-3.5 w-3.5 shrink-0", className)}
    >
      <motion.path
        d="M 3.2 8.4 L 6.4 11.4 L 12.8 4.6"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.26, ease: ROADIX_EASE }}
      />
    </svg>
  );
}

/**
 * Subtle desktop-only cursor magnetic pull (max +/-4px) for non-critical secondary controls.
 * Never apply to emergency SOS CTAs so emergency clicks remain rock-steady.
 */
export function MagneticWrap({
  children,
  className,
  strength = 4,
  disabled = false,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
  disabled?: boolean;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (disabled || reducedMotion || e.pointerType !== "mouse") return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setOffset({
      x: Math.max(-strength, Math.min(strength, relX * strength)),
      y: Math.max(-strength, Math.min(strength, relY * strength)),
    });
  }

  function handlePointerLeave() {
    setOffset({ x: 0, y: 0 });
  }

  if (disabled || reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: "spring", stiffness: 320, damping: 24, mass: 0.5 }}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Tactile spring squash-and-stretch micro-feedback for toggles and role selectors.
 */
export function SquashToggleWrap({
  children,
  className,
  disabled = false,
}: {
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  const reducedMotion = usePrefersReducedMotion();

  if (disabled || reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      whileTap={{ scaleX: 1.015, scaleY: 0.975 }}
      transition={{ type: "spring", stiffness: 460, damping: 26 }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle animated bottom progress sheen rendered inside active loading buttons.
 */
export function ButtonProgressFill({ active }: { active: boolean }) {
  const reducedMotion = usePrefersReducedMotion();

  if (!active || reducedMotion) return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-white/20"
    >
      <span className="animate-shimmer-sweep block h-full w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent" />
    </span>
  );
}

/**
 * Smooth shimmer skeleton handoff shown while dynamic Leaflet maps initialize client-side.
 */
export function MapSkeletonHandoff({
  label = "Loading Dhaka map...",
  heightClassName = "h-[280px] sm:h-[340px]",
}: {
  label?: string;
  heightClassName?: string;
}) {
  return (
    <div
      className={cn(
        "bg-blueprint-grid relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-border/80 bg-surface-subtle shadow-soft-sm",
        heightClassName,
      )}
    >
      <div
        aria-hidden="true"
        className="animate-shimmer-sweep pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/70 to-transparent"
      />
      <span className="relative z-10 inline-flex items-center gap-2 rounded-full border border-roadix-navy/15 bg-white/95 px-4 py-2 font-sans text-sm font-semibold text-roadix-navy shadow-soft-xs">
        <span className="h-2 w-2 rounded-full bg-roadix-red" aria-hidden="true" />
        <span>{label}</span>
      </span>
    </div>
  );
}
