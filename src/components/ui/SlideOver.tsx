import { useEffect, type ReactNode } from 'react'
import { CloseIcon } from './Icons.tsx'

export function SlideOver({
  open,
  title,
  description,
  onClose,
  children,
}: {
  open: boolean
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose, open])

  if (!open) {
    return null
  }

  return (
    <div
      aria-labelledby="slideover-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
    >
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-chassis/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="roadix-drawer-enter relative z-10 flex h-full w-full max-w-lg flex-col border-l border-border-subtle bg-surface shadow-[var(--shadow-drawer)]">
        <div className="flex items-start justify-between gap-4 border-b border-border-subtle px-6 py-5">
          <div>
            <h2
              className="font-display text-lg font-bold tracking-[-0.02em] text-chassis"
              id="slideover-title"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-xs leading-5 text-ink-muted">
                {description}
              </p>
            )}
          </div>

          <button
            aria-label="Close panel"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink-muted hover:bg-surface-subtle hover:text-chassis"
            onClick={onClose}
            type="button"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
      </div>
    </div>
  )
}
