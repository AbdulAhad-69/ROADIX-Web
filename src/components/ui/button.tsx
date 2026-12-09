import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "chamfer-sm inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-tech text-xs font-medium tracking-[0.11em] uppercase transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-roadix-navy focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-roadix-navy text-white hover:bg-roadix-navy-deep",
        emergency: "bg-roadix-red text-white hover:bg-roadix-red-dark",
        outline:
          "border border-roadix-navy/35 bg-white text-roadix-navy hover:bg-roadix-navy hover:text-white",
        secondary:
          "bg-roadix-navy-soft text-roadix-navy hover:bg-roadix-navy-soft/80",
        ghost: "text-roadix-navy hover:bg-muted",
        destructive:
          "border border-roadix-red/30 bg-roadix-red-soft text-roadix-red-dark hover:bg-roadix-red hover:text-white",
      },
      size: {
        sm: "h-9 px-3.5 text-[11px]",
        md: "h-11 px-5 text-xs",
        lg: "h-12 px-6 text-xs",
        icon: "h-10 w-10",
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
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading ? (
        <span
          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      ) : null}
      {children}
    </button>
  );
}

export { buttonVariants };
