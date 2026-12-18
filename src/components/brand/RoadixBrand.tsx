import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandTone = "light" | "dark";
type BrandSize = "compact" | "md" | "lg";

const MARK_DIMENSIONS: Record<BrandSize, string> = {
  compact: "h-8 w-8",
  md: "h-9 w-9",
  lg: "h-11 w-11",
};

const TITLE_DIMENSIONS: Record<BrandSize, string> = {
  compact: "text-lg leading-none",
  md: "text-xl leading-none",
  lg: "text-2xl leading-none",
};

/**
 * Unified horizontal ROADIX logo lockup using the unmodified transparent emblem
 * (never placed inside a white box) paired with crisp Plus Jakarta Sans typography.
 */
export function RoadixBrand({
  tone = "light",
  size = "md",
  subtitle,
  priority = false,
  className,
}: {
  tone?: BrandTone;
  size?: BrandSize;
  subtitle?: string;
  priority?: boolean;
  className?: string;
}) {
  const isLightOnDark = tone === "light";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src="/images/roadix-mark.png"
        alt="ROADIX official logo"
        width={512}
        height={512}
        priority={priority}
        className={cn(
          "shrink-0 object-contain transition-transform duration-300 group-hover:scale-[1.03]",
          MARK_DIMENSIONS[size],
        )}
      />
      <span className="min-w-0">
        <span
          className={cn(
            "block font-display font-bold tracking-[-0.03em]",
            TITLE_DIMENSIONS[size],
            isLightOnDark ? "text-white" : "text-roadix-navy-deep",
          )}
        >
          ROADIX
        </span>
        {subtitle ? (
          <span
            className={cn(
              "mt-0.5 block truncate font-sans text-xs font-medium",
              isLightOnDark ? "text-blue-100/90" : "text-slate-600",
            )}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );
}
