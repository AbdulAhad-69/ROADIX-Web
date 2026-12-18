import type { ReactNode } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type FeedbackVariant = "info" | "success" | "warning" | "error";

const BANNER_STYLES: Record<
  FeedbackVariant,
  {
    wrapper: string;
    badge: string;
    title: string;
    body: string;
    Icon: typeof Info;
  }
> = {
  info: {
    wrapper: "border-roadix-navy/20 bg-roadix-navy-soft/55 text-roadix-navy-deep",
    badge: "bg-white text-roadix-navy shadow-soft-xs",
    title: "text-roadix-navy-deep",
    body: "text-slate-700",
    Icon: Info,
  },
  success: {
    wrapper:
      "border-status-success-border bg-status-success-bg text-status-success-ink",
    badge: "bg-white text-status-success-ink shadow-soft-xs",
    title: "text-status-success-ink",
    body: "text-emerald-900/90",
    Icon: CheckCircle2,
  },
  warning: {
    wrapper:
      "border-status-warning-border bg-status-warning-bg text-status-warning-ink",
    badge: "bg-white text-status-warning-ink shadow-soft-xs",
    title: "text-status-warning-ink",
    body: "text-amber-950/90",
    Icon: AlertTriangle,
  },
  error: {
    wrapper: "border-roadix-red/30 bg-roadix-red-soft text-roadix-red-dark",
    badge: "bg-white text-roadix-red shadow-soft-xs",
    title: "text-roadix-red-dark",
    body: "text-red-900",
    Icon: AlertCircle,
  },
};

export interface AlertBannerProps {
  variant?: FeedbackVariant;
  title?: string;
  description?: string;
  children?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  role?: "status" | "alert";
  className?: string;
}

export function AlertBanner({
  variant = "info",
  title,
  description,
  children,
  action,
  icon,
  role,
  className,
}: AlertBannerProps) {
  const styles = BANNER_STYLES[variant];
  const Icon = styles.Icon;
  const resolvedRole = role ?? (variant === "error" ? "alert" : "status");

  return (
    <div
      role={resolvedRole}
      className={cn(
        "flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start sm:justify-between",
        styles.wrapper,
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span
          className={cn(
            "mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
            styles.badge,
          )}
          aria-hidden="true"
        >
          {icon ?? <Icon className="h-4 w-4" />}
        </span>

        <div className="min-w-0 space-y-1 text-sm">
          {title ? (
            <p className={cn("font-sans font-semibold leading-snug", styles.title)}>
              {title}
            </p>
          ) : null}
          {description ? (
            <p className={cn("leading-relaxed", styles.body)}>{description}</p>
          ) : null}
          {children ? (
            <div className={cn("leading-relaxed", styles.body)}>{children}</div>
          ) : null}
        </div>
      </div>

      {action ? <div className="shrink-0 sm:self-center">{action}</div> : null}
    </div>
  );
}

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  tone?: "neutral" | "navy" | "amber";
  className?: string;
}

const EMPTY_TONES: Record<NonNullable<EmptyStateProps["tone"]>, {
  container: string;
  medallion: string;
}> = {
  neutral: {
    container: "border-border bg-slate-50/80",
    medallion: "bg-white text-roadix-navy shadow-soft-sm border border-border/80",
  },
  navy: {
    container: "border-roadix-navy/20 bg-roadix-navy-soft/35",
    medallion: "bg-white text-roadix-navy shadow-soft-sm border border-roadix-navy/15",
  },
  amber: {
    container: "border-status-warning-border bg-status-warning-bg/65",
    medallion:
      "bg-white text-status-warning-ink shadow-soft-sm border border-status-warning-border",
  },
};

export function EmptyState({
  icon,
  title,
  description,
  action,
  tone = "neutral",
  className,
}: EmptyStateProps) {
  const styles = EMPTY_TONES[tone];

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-8 text-center",
        styles.container,
        className,
      )}
    >
      <div
        className={cn(
          "mb-3.5 inline-flex h-12 w-12 items-center justify-center rounded-full",
          styles.medallion,
        )}
        aria-hidden="true"
      >
        {icon}
      </div>
      <h3 className="font-display text-base font-bold text-roadix-navy-deep">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
