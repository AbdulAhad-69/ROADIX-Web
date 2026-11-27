import type { ReactNode } from 'react'
import { CheckIcon } from './Icons.tsx'

export interface SelectionCardProps {
  name: string
  value: string
  checked: boolean
  onChange: () => void
  title: string
  description: string
  icon: ReactNode
  layout?: 'horizontal' | 'stacked'
  selectedCardClasses?: string
  selectedPillClasses?: string
}

export function SelectionCard({
  name,
  value,
  checked,
  onChange,
  title,
  description,
  icon,
  layout = 'horizontal',
  selectedCardClasses = 'border-chassis bg-surface-subtle ring-1 ring-chassis',
  selectedPillClasses = 'bg-chassis text-white',
}: SelectionCardProps) {
  const indicator = checked ? (
    <span
      className={[
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold',
        selectedPillClasses,
      ].join(' ')}
    >
      <CheckIcon className="h-3 w-3" />
      <span>Selected</span>
    </span>
  ) : (
    <span
      aria-hidden="true"
      className="mt-0.5 h-4 w-4 shrink-0 rounded-full border border-border-strong bg-porcelain transition-[border-color] duration-150 group-hover:border-ink-subtle"
    />
  )

  return (
    <label
      className={[
        'group relative flex min-h-[76px] cursor-pointer rounded-2xl border p-4 transition-[background-color,border-color,box-shadow,transform] duration-150 ease-[var(--ease-roadix)] focus-within:ring-2 focus-within:ring-cat-tire focus-within:ring-offset-2',
        layout === 'stacked' ? 'flex-col gap-3' : 'items-start gap-3.5',
        checked
          ? [selectedCardClasses, 'shadow-[var(--shadow-card)]'].join(' ')
          : 'border-border-subtle bg-surface hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-card)]',
      ].join(' ')}
    >
      <input
        checked={checked}
        className="sr-only"
        name={name}
        onChange={onChange}
        type="radio"
        value={value}
      />

      {layout === 'stacked' ? (
        <>
          <div className="flex w-full items-start justify-between gap-2">
            <div className="shrink-0">{icon}</div>
            {indicator}
          </div>
          <div className="min-w-0">
            <span className="block font-display text-sm font-bold leading-5 text-chassis sm:text-[15px]">
              {title}
            </span>
            <p className="mt-1 text-xs leading-5 text-ink-muted">
              {description}
            </p>
          </div>
        </>
      ) : (
        <>
          <div className="shrink-0">{icon}</div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <span className="font-display text-sm font-bold leading-5 text-chassis sm:text-[15px]">
                {title}
              </span>
              {indicator}
            </div>
            <p className="mt-1 text-xs leading-5 text-ink-muted">
              {description}
            </p>
          </div>
        </>
      )}
    </label>
  )
}
