import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        // 30% Dark Blue structural primary button
        default: "bg-roadix-navy text-white shadow-xs hover:bg-roadix-navy-deep",
        // 10% ROADIX Red emergency SOS CTA
        emergency: "bg-roadix-red text-white shadow-xs hover:bg-roadix-red-dark",
        // 60% Crisp white outlined secondary button
        outline:
          "border border-border bg-white text-roadix-navy shadow-2xs hover:bg-roadix-navy-soft/60",
        secondary:
          "bg-roadix-navy-soft text-roadix-navy hover:bg-roadix-navy-soft/80",
        ghost: "text-roadix-navy hover:bg-muted",
        destructive:
          "border border-red-200 bg-roadix-red-soft text-roadix-red-dark hover:bg-red-100",
      },
      size: {
        sm: "h-9 rounded-lg px-3.5 text-xs",
        md: "h-11 px-4 text-sm",
        lg: "h-12 px-6 text-sm",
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
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      ) : null}
      {children}
    </button>
  );
}

export { buttonVariants };
