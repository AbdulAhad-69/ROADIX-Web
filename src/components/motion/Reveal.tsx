"use client";

import { motion } from "motion/react";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { cn } from "@/lib/utils";

export const ROADIX_EASE = [0.22, 1, 0.36, 1] as const;

interface MaskRevealProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  immediate?: boolean;
}

export function MaskReveal({
  children,
  delay = 0,
  duration = 0.5,
  className,
  immediate = false,
}: MaskRevealProps) {
  const reducedMotion = usePrefersReducedMotion();

  if (reducedMotion) {
    return (
      <span
        className={cn(
          "block pt-[0.04em] mt-[0.04em] pb-[0.18em] mb-[0.18em]",
          className,
        )}
      >
        <span className="block">{children}</span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        "block overflow-hidden pt-[0.04em] mt-[0.04em] pb-[0.18em] mb-[0.18em]",
        className,
      )}
    >
      {immediate ? (
        <motion.span
          className="block will-change-transform"
          initial={{ y: "88%", opacity: 0.01 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{ duration, delay, ease: ROADIX_EASE }}
        >
          {children}
        </motion.span>
      ) : (
        <motion.span
          className="block will-change-transform"
          initial={{ y: "88%", opacity: 0.01 }}
          whileInView={{ y: "0%", opacity: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration, delay, ease: ROADIX_EASE }}
        >
          {children}
        </motion.span>
      )}
    </span>
  );
}

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  className?: string;
  immediate?: boolean;
}

export function ScrollReveal({
  children,
  delay = 0,
  duration = 0.45,
  y = 14,
  className,
  immediate = false,
}: ScrollRevealProps) {
  const reducedMotion = usePrefersReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  if (immediate) {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0.01, y }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration, delay, ease: ROADIX_EASE }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0.01, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration, delay, ease: ROADIX_EASE }}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
  delayChildren?: number;
  immediate?: boolean;
}

export function StaggerGroup({
  children,
  className,
  staggerDelay = 0.06,
  delayChildren = 0,
  immediate = false,
}: StaggerGroupProps) {
  const reducedMotion = usePrefersReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren,
      },
    },
  };

  if (immediate) {
    return (
      <motion.div
        className={className}
        variants={variants}
        initial="hidden"
        animate="visible"
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: "some" }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0.01, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.42, ease: ROADIX_EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

interface InteractiveSurfaceProps {
  children: React.ReactNode;
  className?: string;
  hoverY?: number;
  tapScale?: number;
  disabled?: boolean;
}

export function InteractiveSurface({
  children,
  className,
  hoverY = -2,
  tapScale = 0.985,
  disabled = false,
}: InteractiveSurfaceProps) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <motion.div
      className={className}
      whileHover={disabled || reducedMotion ? undefined : { y: hoverY }}
      whileTap={disabled || reducedMotion ? undefined : { scale: tapScale }}
      transition={{ duration: 0.2, ease: ROADIX_EASE }}
    >
      {children}
    </motion.div>
  );
}

type StatusPulseTone = "red" | "navy" | "success" | "warning";

const PULSE_TONES: Record<StatusPulseTone, { dot: string; ring: string }> = {
  red: { dot: "bg-roadix-red", ring: "bg-roadix-red/45" },
  navy: { dot: "bg-roadix-navy", ring: "bg-roadix-navy/35" },
  success: { dot: "bg-emerald-500", ring: "bg-emerald-400/45" },
  warning: { dot: "bg-amber-500", ring: "bg-amber-400/45" },
};

export function StatusPulse({
  tone = "red",
  size = "md",
  className,
}: {
  tone?: StatusPulseTone;
  size?: "sm" | "md";
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const palette = PULSE_TONES[tone];
  const dim = size === "sm" ? "h-2 w-2" : "h-2.5 w-2.5";

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center",
        dim,
        className,
      )}
    >
      {!reducedMotion ? (
        <span
          className={cn(
            "animate-pulse-ring absolute inset-0 rounded-full",
            palette.ring,
          )}
        />
      ) : null}
      <span className={cn("relative rounded-full", dim, palette.dot)} />
    </span>
  );
}
