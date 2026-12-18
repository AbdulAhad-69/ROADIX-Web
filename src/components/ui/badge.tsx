import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-sans text-xs font-semibold leading-tight transition-colors",
  {
    variants: {
      variant: {
        navy: "border-roadix-navy bg-roadix-navy text-white",
        softNavy: "border-roadix-navy/20 bg-roadix-navy-soft text-roadix-navy",
        outline: "border-roadix-navy/25 bg-white text-roadix-navy",
        muted: "border-border bg-muted text-slate-700",
        red: "border-roadix-red bg-roadix-red text-white",
        softRed: "border-roadix-red/25 bg-roadix-red-soft text-roadix-red-dark",
        success:
          "border-status-success-border bg-status-success-bg text-status-success-ink",
        warning:
          "border-status-warning-border bg-status-warning-bg text-status-warning-ink",
      },
    },
    defaultVariants: {
      variant: "softNavy",
    },
  },
);

const DOT_TONES: Record<
  NonNullable<VariantProps<typeof badgeVariants>["variant"]>,
  string
> = {
  navy: "bg-white",
  softNavy: "bg-roadix-navy",
  outline: "bg-roadix-navy",
  muted: "bg-slate-500",
  red: "bg-white",
  softRed: "bg-roadix-red",
  success: "bg-status-success-ink",
  warning: "bg-status-warning-ink",
};

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

export function Badge({
  className,
  variant = "softNavy",
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const resolvedVariant = variant ?? "softNavy";

  return (
    <span
      className={cn(badgeVariants({ variant: resolvedVariant }), className)}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className={cn("h-1.5 w-1.5 shrink-0 rounded-full", DOT_TONES[resolvedVariant])}
        />
      ) : null}
      {children}
    </span>
  );
}
