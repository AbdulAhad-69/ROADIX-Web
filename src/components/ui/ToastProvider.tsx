import {
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { AlertTriangleIcon, CheckIcon, CloseIcon, ShieldCheckIcon } from './Icons.tsx'
import { ToastContext, type ToastInput, type ToastVariant } from './toastStore.ts'

interface ToastItem extends ToastInput {
  id: string
  variant: ToastVariant
}

const VARIANT_CLASSES: Record<ToastVariant, string> = {
  success: 'border-cat-fuel-border bg-surface text-chassis',
  error: 'border-crimson-border bg-surface text-chassis',
  info: 'border-cat-tire-border bg-surface text-chassis',
}

const ICON_CLASSES: Record<ToastVariant, string> = {
  success: 'bg-cat-fuel-soft text-cat-fuel-ink',
  error: 'bg-crimson-soft text-crimson',
  info: 'bg-cat-tire-soft text-cat-tire-ink',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const pushToast = useCallback(
    (toast: ToastInput) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      const variant = toast.variant ?? 'info'
      setToasts((prev) => [...prev.slice(-3), { ...toast, id, variant }])
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id))
      }, 4500)
    },
    [],
  )

  const value = useMemo(() => ({ pushToast }), [pushToast])

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        aria-relevant="additions text"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 pl-4"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            className={[
              'roadix-toast-enter pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-[var(--shadow-card-hover)]',
              VARIANT_CLASSES[item.variant],
            ].join(' ')}
            role={item.variant === 'error' ? 'alert' : 'status'}
          >
            <span
              className={[
                'mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl',
                ICON_CLASSES[item.variant],
              ].join(' ')}
            >
              {item.variant === 'success' ? (
                <CheckIcon className="h-4 w-4" />
              ) : item.variant === 'error' ? (
                <AlertTriangleIcon className="h-4 w-4" />
              ) : (
                <ShieldCheckIcon className="h-4 w-4" />
              )}
            </span>

            <div className="min-w-0 flex-1">
              <p className="font-display text-xs font-bold text-chassis">
                {item.title}
              </p>
              {item.description && (
                <p className="mt-0.5 text-xs leading-5 text-ink-muted">
                  {item.description}
                </p>
              )}
            </div>

            <button
              aria-label="Dismiss notification"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-subtle hover:bg-surface-subtle hover:text-chassis"
              onClick={() => dismiss(item.id)}
              type="button"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
