"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { GlitchText } from "@/components/ui/glitch-text";
import { cn } from "@/lib/utils";

function PixelChevron({ className }: { className?: string }) {
  return (
    <svg
      width="8"
      height="9"
      viewBox="0 0 8 9"
      fill="currentColor"
      aria-hidden="true"
      className={cn(
        "shrink-0 transition-transform duration-200 group-hover/chamfer:translate-x-0.5",
        className,
      )}
    >
      <rect x="0" y="0" width="2.5" height="2.5" />
      <rect x="3" y="3.2" width="2.5" height="2.5" />
      <rect x="0" y="6.4" width="2.5" height="2.5" />
    </svg>
  );
}

type ChamferVariant = "emergency" | "navy" | "outline-light" | "outline-dark";

interface ChamferButtonProps {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: ChamferVariant;
  className?: string;
  fullWidth?: boolean;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

const outerBorderTone: Record<ChamferVariant, string> = {
  emergency:
    "bg-roadix-red hover:drop-shadow-[0_0_14px_rgba(220,38,38,0.5)]",
  navy:
    "bg-roadix-navy hover:drop-shadow-[0_0_12px_rgba(15,36,71,0.35)]",
  "outline-light":
    "bg-white/60 hover:bg-white hover:drop-shadow-[0_0_12px_rgba(255,255,255,0.28)]",
  "outline-dark":
    "bg-roadix-navy/50 hover:bg-roadix-navy hover:drop-shadow-[0_0_10px_rgba(15,36,71,0.22)]",
};

const innerSurfaceTone: Record<ChamferVariant, string> = {
  emergency: "bg-roadix-red text-white hover:bg-roadix-red-dark",
  navy: "bg-roadix-navy text-white hover:bg-roadix-navy-deep",
  "outline-light":
    "bg-roadix-navy text-white hover:bg-white hover:text-roadix-navy-deep",
  "outline-dark":
    "bg-white text-roadix-navy-deep hover:bg-roadix-navy hover:text-white",
};

export function ChamferButton({
  label,
  href,
  onClick,
  variant = "emergency",
  className,
  fullWidth = false,
  type = "button",
  disabled = false,
}: ChamferButtonProps) {
  const [glitchTick, setGlitchTick] = useState(0);

  const content = (
    <motion.span
      whileTap={disabled ? undefined : { scale: 0.985 }}
      transition={{ type: "spring", stiffness: 460, damping: 28 }}
      className={cn(
        "group/chamfer chamfer-sm inline-flex p-[1px] transition-all duration-200",
        outerBorderTone[variant],
        fullWidth ? "w-full" : "w-fit",
        disabled && "pointer-events-none opacity-50",
        className,
      )}
      onMouseEnter={() => setGlitchTick((n) => n + 1)}
      onFocus={() => setGlitchTick((n) => n + 1)}
    >
      <span
        className={cn(
          "chamfer-sm flex h-10 w-full items-center justify-center gap-2.5 px-5 font-tech text-xs font-medium tracking-[0.11em] uppercase transition-colors duration-200",
          innerSurfaceTone[variant],
        )}
      >
        <PixelChevron />
        <GlitchText text={label} trigger={glitchTick} className="tabular-nums" />
      </span>
    </motion.span>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-label={label}
        className={cn(
          "inline-block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red",
          fullWidth && "w-full",
        )}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      className={cn(
        "inline-block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red",
        fullWidth && "w-full",
      )}
    >
      {content}
    </button>
  );
}
