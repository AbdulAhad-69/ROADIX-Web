import * as React from "react";
import { cn } from "@/lib/utils";

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}

const controlBase =
  "w-full border bg-white px-3.5 py-2.5 text-sm text-roadix-navy-deep placeholder:text-slate-400 transition focus:outline-none focus:ring-2 focus:ring-roadix-navy/20 focus:border-roadix-navy disabled:cursor-not-allowed disabled:opacity-60";

function borderFor(error?: string) {
  return error ? "border-roadix-red" : "border-input hover:border-roadix-navy/60";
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
        className="block font-tech text-xs font-medium tracking-[0.09em] text-roadix-navy uppercase"
      >
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(controlBase, borderFor(error), className)}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-roadix-red">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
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
        className="block font-tech text-xs font-medium tracking-[0.09em] text-roadix-navy uppercase"
      >
        {label}
      </label>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(controlBase, borderFor(error), className)}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-roadix-red">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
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
        className="block font-tech text-xs font-medium tracking-[0.09em] text-roadix-navy uppercase"
      >
        {label}
      </label>
      <textarea
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(controlBase, borderFor(error), className)}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-roadix-red">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
