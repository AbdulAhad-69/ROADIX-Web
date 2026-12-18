import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "relative inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl whitespace-nowrap font-sans font-semibold transition-all duration-200 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-roadix-navy/15 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-roadix-navy text-white shadow-soft-xs hover:bg-roadix-navy-deep hover:shadow-soft-sm",
        emergency:
          "bg-roadix-red text-white shadow-soft-xs hover:bg-roadix-red-dark hover:shadow-red-cta",
        outline:
          "border border-roadix-navy/30 bg-white text-roadix-navy shadow-soft-xs hover:border-roadix-navy hover:bg-roadix-navy hover:text-white",
        secondary:
          "bg-roadix-navy-soft text-roadix-navy hover:bg-roadix-navy-soft/80",
        ghost: "text-roadix-navy hover:bg-muted",
        destructive:
          "border border-roadix-red/30 bg-roadix-red-soft text-roadix-red-dark hover:border-roadix-red hover:bg-roadix-red hover:text-white",
      },
      size: {
        sm: "min-h-11 px-4 text-xs",
        md: "min-h-11 px-5 text-sm",
        lg: "min-h-12 px-6 text-sm",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  if (asChild) {
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {children}
      </Comp>
    );
  }

  return (
    <button
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading ? (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-white/20 motion-reduce:hidden"
          >
            <span className="animate-shimmer-sweep block h-full w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent" />
          </span>
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            aria-hidden="true"
          />
        </>
      ) : null}
      {children}
    </button>
  );
}

export { buttonVariants };
