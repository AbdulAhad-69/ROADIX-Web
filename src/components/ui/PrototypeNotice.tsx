import { StatusBadge } from './StatusBadge.tsx'

export interface PrototypeNoticeProps {
  compact?: boolean
  className?: string
}

export function PrototypeNotice({
  compact = false,
  className = '',
}: PrototypeNoticeProps) {
  return (
    <section
      aria-label="Prototype scope notice"
      className={[
        'rounded-2xl border border-cat-battery-border bg-cat-battery-soft/90 text-cat-battery-ink',
        compact ? 'px-4 py-3' : 'p-4 sm:px-5 sm:py-4',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusBadge tone="prototype">Front-end prototype</StatusBadge>
          <p className="text-sm font-semibold text-cat-battery-ink">
            Local browser preview only — no live dispatch connected
          </p>
        </div>
      </div>
      {!compact && (
        <p className="mt-2 text-xs leading-5 text-cat-battery-ink/90 sm:text-sm sm:leading-6">
          Submitting creates a local draft preview in your browser tab only.
          Supabase, maps, geolocation, authentication, file uploads, dispatch,
          notifications, and payments are intentionally not connected in this
          milestone.
        </p>
      )}
    </section>
  )
}
