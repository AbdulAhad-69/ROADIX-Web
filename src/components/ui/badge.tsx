import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight",
  {
    variants: {
      variant: {
        navy: "border-roadix-navy bg-roadix-navy text-white",
        softNavy: "border-blue-200/80 bg-roadix-navy-soft text-roadix-navy",
        outline: "border-border bg-white text-roadix-navy",
        muted: "border-border bg-muted text-muted-foreground",
        red: "border-roadix-red bg-roadix-red text-white",
        softRed: "border-red-200 bg-roadix-red-soft text-roadix-red-dark",
      },
    },
    defaultVariants: {
      variant: "softNavy",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
