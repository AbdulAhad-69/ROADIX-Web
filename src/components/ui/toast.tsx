"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ROADIX_EASE } from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { cn } from "@/lib/utils";

export type ToastVariant = "success" | "info" | "warning" | "error";

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  durationMs?: number;
}

interface ToastRecord extends ToastInput {
  id: string;
  variant: ToastVariant;
  durationMs: number;
}

interface ToastContextValue {
  toast: (input: ToastInput) => string;
  dismiss: (id?: string) => void;
}

const DEFAULT_DURATION_MS = 4200;
const MAX_TOASTS = 3;

const ToastContext = createContext<ToastContextValue>({
  toast: () => "",
  dismiss: () => {},
});

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}

const VARIANT_STYLES: Record<
  ToastVariant,
  {
    container: string;
    badge: string;
    title: string;
    progress: string;
    Icon: typeof CheckCircle2;
  }
> = {
  success: {
    container: "border-status-success-border bg-white/95 backdrop-blur-md shadow-soft-md",
    badge: "bg-status-success-bg text-status-success-ink",
    title: "text-roadix-navy-deep",
    progress: "bg-status-success-ink",
    Icon: CheckCircle2,
  },
  info: {
    container: "border-roadix-navy/20 bg-white/95 backdrop-blur-md shadow-soft-md",
    badge: "bg-roadix-navy-soft text-roadix-navy",
    title: "text-roadix-navy-deep",
    progress: "bg-roadix-navy",
    Icon: Info,
  },
  warning: {
    container: "border-status-warning-border bg-white/95 backdrop-blur-md shadow-soft-md",
    badge: "bg-status-warning-bg text-status-warning-ink",
    title: "text-roadix-navy-deep",
    progress: "bg-status-warning-ink",
    Icon: AlertTriangle,
  },
  error: {
    container: "border-roadix-red/30 bg-white/95 backdrop-blur-md shadow-soft-md",
    badge: "bg-roadix-red-soft text-roadix-red-dark",
    title: "text-roadix-navy-deep",
    progress: "bg-roadix-red",
    Icon: AlertCircle,
  },
};

interface ToastCardProps {
  item: ToastRecord;
  stackOffset: number;
  reducedMotion: boolean;
  onDismiss: (id: string) => void;
}

function ToastCard({ item, stackOffset, reducedMotion, onDismiss }: ToastCardProps) {
  const { container, badge, title, progress, Icon } = VARIANT_STYLES[item.variant];
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);
  const remainingRef = useRef<number>(item.durationMs);
  const pausedRef = useRef<boolean>(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleDismiss = useCallback(
    (delayMs: number) => {
      clearTimer();
      if (delayMs <= 0) {
        onDismiss(item.id);
        return;
      }
      startedAtRef.current = Date.now();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        onDismiss(item.id);
      }, delayMs);
    },
    [clearTimer, item.id, onDismiss],
  );

  useEffect(() => {
    if (item.durationMs <= 0) return;
    remainingRef.current = item.durationMs;
    scheduleDismiss(item.durationMs);
    return clearTimer;
  }, [clearTimer, item.durationMs, scheduleDismiss]);

  function handlePause() {
    if (pausedRef.current || item.durationMs <= 0) return;
    pausedRef.current = true;
    setPaused(true);
    if (timerRef.current !== null) {
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(250, remainingRef.current - elapsed);
      clearTimer();
    }
  }

  function handleResume() {
    if (!pausedRef.current || item.durationMs <= 0) return;
    pausedRef.current = false;
    setPaused(false);
    scheduleDismiss(remainingRef.current);
  }

  const depthScale = reducedMotion ? 1 : Math.max(0.94, 1 - stackOffset * 0.03);
  const depthOpacity = reducedMotion ? 1 : Math.max(0.84, 1 - stackOffset * 0.08);

  return (
    <motion.div
      layout={!reducedMotion}
      role={item.variant === "error" ? "alert" : "status"}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }}
      animate={
        reducedMotion
          ? { opacity: 1 }
          : { opacity: depthOpacity, y: 0, scale: depthScale }
      }
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
      transition={
        reducedMotion
          ? { duration: 0.14 }
          : { duration: 0.24, ease: ROADIX_EASE }
      }
      onMouseEnter={handlePause}
      onMouseLeave={handleResume}
      onFocus={handlePause}
      onBlur={handleResume}
      className={cn(
        "pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-2xl border p-3.5 pr-2 text-left",
        container,
      )}
    >
      <span
        className={cn(
          "mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          badge,
        )}
        aria-hidden="true"
      >
        <Icon className="h-4 w-4" />
      </span>

      <div className="min-w-0 flex-1 py-0.5">
        <p className={cn("font-sans text-sm font-semibold leading-snug", title)}>
          {item.title}
        </p>
        {item.description ? (
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
            {item.description}
          </p>
        ) : null}
      </div>

      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(item.id)}
        className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-slate-500 transition hover:bg-muted hover:text-roadix-navy-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-navy"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      {!reducedMotion && item.durationMs > 0 ? (
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 1 }}
          animate={{ scaleX: paused ? undefined : 0 }}
          transition={{ duration: item.durationMs / 1000, ease: "linear" }}
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left opacity-65",
            progress,
          )}
        />
      ) : null}
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const counterRef = useRef(0);
  const reducedMotion = usePrefersReducedMotion();

  const dismiss = useCallback((id?: string) => {
    if (!id) {
      setToasts([]);
      return;
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback((input: ToastInput): string => {
    counterRef.current += 1;
    const id = `roadix-toast-${counterRef.current}`;
    const next: ToastRecord = {
      id,
      title: input.title,
      description: input.description,
      variant: input.variant ?? "info",
      durationMs: input.durationMs ?? DEFAULT_DURATION_MS,
    };

    setToasts((prev) => [...prev, next].slice(-MAX_TOASTS));
    return id;
  }, []);

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-relevant="additions text"
        className="pointer-events-none fixed inset-x-4 top-[4.5rem] z-[60] flex flex-col gap-2.5 sm:inset-x-auto sm:top-auto sm:right-5 sm:bottom-5 sm:w-full sm:max-w-sm"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {toasts.map((item, idx) => (
            <ToastCard
              key={item.id}
              item={item}
              stackOffset={toasts.length - 1 - idx}
              reducedMotion={reducedMotion}
              onDismiss={dismiss}
            />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
