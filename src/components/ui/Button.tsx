import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant =
  | 'emergency'
  | 'primary'
  | 'secondary'
  | 'secondary-dark'
  | 'ghost'
export type ButtonSize = 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  emergency:
    'bg-crimson text-white shadow-[var(--shadow-cta)] hover:bg-crimson-hover active:scale-[0.985] disabled:bg-red-300 disabled:shadow-none',
  primary:
    'bg-chassis text-white shadow-sm hover:bg-chassis-soft active:scale-[0.985] disabled:bg-slate-400',
  secondary:
    'border border-border-strong bg-surface text-chassis hover:border-chassis-soft/40 hover:bg-surface-subtle active:scale-[0.985] disabled:opacity-50',
  'secondary-dark':
    'border border-slate-600 bg-chassis-soft text-porcelain hover:border-slate-400 hover:bg-slate-800 active:scale-[0.985] disabled:opacity-50',
  ghost:
    'text-ink-muted hover:bg-surface-subtle hover:text-chassis active:scale-[0.985] disabled:opacity-50',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'min-h-11 rounded-xl px-4 py-2.5 text-sm',
  lg: 'min-h-12 rounded-2xl px-6 py-3 text-base',
}

export function Button({
  variant = 'primary',
  size = 'lg',
  loading = false,
  leadingIcon,
  trailingIcon,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading

  return (
    <button
      aria-busy={loading || undefined}
      className={[
        'inline-flex cursor-pointer items-center justify-center gap-2 font-semibold tracking-[-0.01em] transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-[var(--ease-roadix)] disabled:cursor-not-allowed disabled:active:scale-100',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      disabled={isDisabled}
      type={type}
      {...props}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        leadingIcon
      )}
      <span>{children}</span>
      {!loading && trailingIcon}
    </button>
  )
}
