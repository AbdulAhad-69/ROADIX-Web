import type { ReactNode } from 'react'
import {
  STATUS_TONE_CLASSES,
  type StatusTone,
} from '../../design-system/tokens.ts'

export interface StatusBadgeProps {
  tone?: StatusTone
  children: ReactNode
  icon?: ReactNode
  className?: string
}

export function StatusBadge({
  tone = 'neutral',
  children,
  icon,
  className = '',
}: StatusBadgeProps) {
  const styles = STATUS_TONE_CLASSES[tone]

  return (
    <span
      className={[
        'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold tracking-[0.01em]',
        styles.container,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {icon ?? (
        <span
          aria-hidden="true"
          className={['h-1.5 w-1.5 shrink-0 rounded-full', styles.dot].join(' ')}
        />
      )}
      <span>{children}</span>
    </span>
  )
}
