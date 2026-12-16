"use client";

import { motion } from "motion/react";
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
  duration = 0.65,
  className,
  immediate = false,
}: MaskRevealProps) {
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
          initial={{ y: "105%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{ duration, delay, ease: ROADIX_EASE }}
        >
          {children}
        </motion.span>
      ) : (
        <motion.span
          className="block will-change-transform"
          initial={{ y: "105%", opacity: 0 }}
          whileInView={{ y: "0%", opacity: 1 }}
          viewport={{ once: true, amount: 0.25 }}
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
  duration = 0.55,
  y = 20,
  className,
  immediate = false,
}: ScrollRevealProps) {
  if (immediate) {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0, y }}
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
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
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
  staggerDelay = 0.08,
  delayChildren = 0,
  immediate = false,
}: StaggerGroupProps) {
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
      viewport={{ once: true, amount: 0.14 }}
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
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: ROADIX_EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}
