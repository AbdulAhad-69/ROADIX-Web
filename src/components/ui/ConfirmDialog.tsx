import { useEffect, type ReactNode } from 'react'
import { Button } from './Button.tsx'
import { AlertTriangleIcon, CloseIcon } from './Icons.tsx'

export interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'danger' | 'primary'
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
  children?: ReactNode
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
  onConfirm,
  onCancel,
  children,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !loading) {
        onCancel()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [loading, onCancel, open])

  if (!open) {
    return null
  }

  return (
    <div
      aria-describedby="confirm-dialog-description"
      aria-labelledby="confirm-dialog-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="alertdialog"
    >
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-chassis/50 backdrop-blur-[2px]"
        onClick={() => {
          if (!loading) onCancel()
        }}
      />

      <div className="roadix-step-enter relative z-10 w-full max-w-md rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card-hover)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={[
                'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border',
                tone === 'danger'
                  ? 'border-crimson-border bg-crimson-soft text-crimson'
                  : 'border-cat-tire-border bg-cat-tire-soft text-cat-tire-ink',
              ].join(' ')}
            >
              <AlertTriangleIcon className="h-5 w-5" />
            </span>
            <div>
              <h2
                className="font-display text-base font-bold text-chassis"
                id="confirm-dialog-title"
              >
                {title}
              </h2>
              <p
                className="mt-1 text-xs leading-5 text-ink-muted"
                id="confirm-dialog-description"
              >
                {description}
              </p>
            </div>
          </div>

          <button
            aria-label="Close dialog"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-ink-subtle hover:bg-surface-subtle hover:text-chassis disabled:opacity-50"
            disabled={loading}
            onClick={onCancel}
            type="button"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {children && <div className="mt-4">{children}</div>}

        <div className="mt-6 flex flex-wrap justify-end gap-2.5 border-t border-border-subtle pt-4">
          <Button
            disabled={loading}
            onClick={onCancel}
            size="md"
            variant="secondary"
          >
            {cancelLabel}
          </Button>
          <Button
            loading={loading}
            onClick={onConfirm}
            size="md"
            variant={tone === 'danger' ? 'emergency' : 'primary'}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
