"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { ButtonProgressFill } from "@/components/motion/MicroInteractions";
import { ROADIX_EASE } from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { cn } from "@/lib/utils";

type ActionVariant = "emergency" | "navy" | "outline-light" | "outline-dark";
type ActionSize = "md" | "lg";

export interface ChamferButtonProps {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: ActionVariant;
  size?: ActionSize;
  icon?: ReactNode;
  className?: string;
  fullWidth?: boolean;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  loading?: boolean;
}

const variantTones: Record<ActionVariant, string> = {
  emergency:
    "bg-roadix-red text-white border border-roadix-red shadow-soft-xs hover:bg-roadix-red-dark hover:border-roadix-red-dark hover:shadow-red-cta",
  navy:
    "bg-roadix-navy text-white border border-roadix-navy shadow-soft-xs hover:bg-roadix-navy-deep hover:border-roadix-navy-deep hover:shadow-soft-md",
  "outline-light":
    "bg-white/10 text-white border border-white/40 backdrop-blur-sm hover:bg-white hover:text-roadix-navy-deep hover:border-white hover:shadow-soft-sm",
  "outline-dark":
    "bg-white text-roadix-navy-deep border border-roadix-navy/25 shadow-soft-xs hover:bg-roadix-navy hover:text-white hover:border-roadix-navy hover:shadow-soft-sm",
};

const sizeTones: Record<ActionSize, string> = {
  md: "min-h-11 px-5 py-2.5 text-sm",
  lg: "min-h-12 px-6 py-3 text-base",
};

export function ChamferButton({
  label,
  href,
  onClick,
  variant = "emergency",
  size = "md",
  icon,
  className,
  fullWidth = false,
  type = "button",
  disabled = false,
  loading = false,
}: ChamferButtonProps) {
  const reducedMotion = usePrefersReducedMotion();
  const isBlocked = disabled || loading;

  const visualContent = (
    <motion.span
      whileHover={isBlocked || reducedMotion ? undefined : { y: -1 }}
      whileTap={isBlocked || reducedMotion ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.18, ease: ROADIX_EASE }}
      className={cn(
        "group/cta relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-xl font-sans font-semibold tracking-normal transition-all duration-200",
        sizeTones[size],
        variantTones[variant],
        fullWidth ? "w-full" : "w-fit",
        isBlocked && "pointer-events-none opacity-60",
        className,
      )}
    >
      <ButtonProgressFill active={loading} />
      {loading ? (
        <span
          className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      ) : icon ? (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {icon}
        </span>
      ) : (
        <ChevronRight
          className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/cta:translate-x-0.5"
          aria-hidden="true"
        />
      )}
      <span className="text-center leading-snug">{label}</span>
    </motion.span>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-label={label}
        aria-disabled={isBlocked || undefined}
        className={cn(
          "inline-flex rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red",
          fullWidth && "w-full",
          isBlocked && "pointer-events-none",
        )}
      >
        {visualContent}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={isBlocked}
      aria-busy={loading || undefined}
      onClick={onClick}
      aria-label={label}
      className={cn(
        "inline-flex cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red disabled:cursor-not-allowed",
        fullWidth && "w-full",
      )}
    >
      {visualContent}
    </button>
  );
}
