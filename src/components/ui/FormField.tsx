import type {
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from 'react'

export interface FormFieldProps {
  id: string
  label: string
  requirement?: 'required' | 'optional' | 'prototype-optional'
  hint?: string
  error?: string
  counter?: { current: number; max: number }
  footerNote?: string
  children: ReactNode
}

export function FormField({
  id,
  label,
  requirement,
  hint,
  error,
  counter,
  footerNote,
  children,
}: FormFieldProps) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label
          className="font-display text-sm font-bold tracking-[-0.01em] text-chassis sm:text-[15px]"
          htmlFor={id}
        >
          {label}
          {requirement === 'required' && (
            <span className="ml-1.5 font-sans text-xs font-semibold text-crimson">
              Required
            </span>
          )}
          {requirement === 'optional' && (
            <span className="ml-1.5 font-sans text-xs font-medium text-ink-subtle">
              Optional
            </span>
          )}
          {requirement === 'prototype-optional' && (
            <span className="ml-1.5 font-sans text-xs font-medium text-ink-subtle">
              Optional in prototype
            </span>
          )}
        </label>
        {counter && (
          <span
            className={[
              'text-xs font-medium tabular-nums',
              counter.current > counter.max
                ? 'text-crimson-hover'
                : 'text-ink-subtle',
            ].join(' ')}
          >
            {counter.current}/{counter.max}
          </span>
        )}
      </div>

      {hint && (
        <p className="mt-1 text-xs leading-5 text-ink-muted sm:text-sm" id={`hint-${id}`}>
          {hint}
        </p>
      )}

      <div className="mt-2">{children}</div>

      {error ? (
        <p
          className="mt-1.5 text-sm font-medium text-crimson-hover"
          id={`error-${id}`}
        >
          {error}
        </p>
      ) : (
        footerNote && (
          <p className="mt-1.5 text-xs text-ink-subtle">{footerNote}</p>
        )
      )}
    </div>
  )
}

const INPUT_BASE =
  'block w-full rounded-xl border bg-surface px-4 text-base text-chassis placeholder:text-ink-subtle/75 transition-[border-color,box-shadow] duration-150 ease-[var(--ease-roadix)] focus:outline-none focus-visible:border-cat-tire focus-visible:ring-2 focus-visible:ring-cat-tire/20'

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean
}

export function TextInput({
  hasError = false,
  className = '',
  ...props
}: TextInputProps) {
  return (
    <input
      className={[
        INPUT_BASE,
        'min-h-12 py-2.5',
        hasError
          ? 'border-crimson bg-crimson-soft/30'
          : 'border-border-strong hover:border-ink-subtle',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  )
}

export interface TextAreaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean
}

export function TextArea({
  hasError = false,
  className = '',
  ...props
}: TextAreaProps) {
  return (
    <textarea
      className={[
        INPUT_BASE,
        'py-3 leading-6',
        hasError
          ? 'border-crimson bg-crimson-soft/30'
          : 'border-border-strong hover:border-ink-subtle',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  )
}
