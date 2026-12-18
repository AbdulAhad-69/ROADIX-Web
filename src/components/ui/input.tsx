import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}

const controlBase =
  "min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-base sm:text-sm text-roadix-navy-deep shadow-soft-xs placeholder:text-slate-400 transition-all duration-150 focus:outline-none focus:border-roadix-navy focus:ring-4 focus:ring-roadix-navy/10 focus-visible:border-roadix-navy focus-visible:ring-4 focus-visible:ring-roadix-navy/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60";

function borderFor(error?: string) {
  return error
    ? "border-roadix-red focus:border-roadix-red focus:ring-roadix-red/15 focus-visible:border-roadix-red focus-visible:ring-roadix-red/15"
    : "border-input hover:border-roadix-navy/50";
}

function describedBy(id: string, error?: string, hint?: string) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

function FieldFeedback({
  id,
  error,
  hint,
}: {
  id: string;
  error?: string;
  hint?: string;
}) {
  if (error) {
    return (
      <p
        id={`${id}-error`}
        role="alert"
        className="flex items-center gap-1.5 text-xs font-medium text-roadix-red-dark"
      >
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{error}</span>
      </p>
    );
  }
  if (hint) {
    return (
      <p id={`${id}-hint`} className="text-xs text-slate-600">
        {hint}
      </p>
    );
  }
  return null;
}

export function Input({
  id,
  label,
  error,
  hint,
  className,
  ...props
}: FieldProps & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block font-sans text-sm font-semibold text-roadix-navy"
      >
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(controlBase, borderFor(error), className)}
        {...props}
      />
      <FieldFeedback id={id} error={error} hint={hint} />
    </div>
  );
}

export function Select({
  id,
  label,
  error,
  hint,
  className,
  children,
  ...props
}: FieldProps & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block font-sans text-sm font-semibold text-roadix-navy"
      >
        {label}
      </label>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(controlBase, borderFor(error), className)}
        {...props}
      >
        {children}
      </select>
      <FieldFeedback id={id} error={error} hint={hint} />
    </div>
  );
}

export function Textarea({
  id,
  label,
  error,
  hint,
  className,
  ...props
}: FieldProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block font-sans text-sm font-semibold text-roadix-navy"
      >
        {label}
      </label>
      <textarea
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(controlBase, borderFor(error), className)}
        {...props}
      />
      <FieldFeedback id={id} error={error} hint={hint} />
    </div>
  );
}
