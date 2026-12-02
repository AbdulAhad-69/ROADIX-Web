import { Check, RefreshCw } from 'lucide-react'
import {
  AlertTriangleIcon,
  Button,
  ServiceCategoryIcon,
  StatusBadge,
} from '../../components/ui/index.ts'
import {
  SERVICE_CATEGORY_STYLES,
  type ServiceCategoryTokenKey,
} from '../../design-system/tokens.ts'
import type {
  DiagnosticQuoteRow,
  RequestStatusValue,
  ServiceCategoryRow,
} from '../app-data/roadixApi.ts'
import {
  formatBdtAmount,
  formatQuoteStatusLabel,
  formatRequestStatusLabel,
  formatTimestampShort,
  getQuoteStatusTone,
  getRequestStatusTone,
} from './workspaceFormatters.ts'

const PIPELINE_STEPS: Array<{ key: RequestStatusValue; shortLabel: string }> = [
  { key: 'requested', shortLabel: 'Requested' },
  { key: 'assigned', shortLabel: 'Assigned' },
  { key: 'en_route', shortLabel: 'En Route' },
  { key: 'arrived', shortLabel: 'Arrived' },
  { key: 'diagnosing', shortLabel: 'Diagnosing' },
  { key: 'quote_pending', shortLabel: 'Quote Sent' },
  { key: 'quote_approved', shortLabel: 'Approved' },
  { key: 'servicing', shortLabel: 'Servicing' },
  { key: 'completed', shortLabel: 'Completed' },
]

export function RequestStatusPill({ status }: { status: RequestStatusValue }) {
  return (
    <StatusBadge tone={getRequestStatusTone(status)}>
      {formatRequestStatusLabel(status)}
    </StatusBadge>
  )
}

export function RequestProgressStepper({
  status,
}: {
  status: RequestStatusValue
}) {
  if (status === 'cancelled' || status === 'escalated_towing') {
    return (
      <div className="mt-4 rounded-2xl border border-crimson-border bg-crimson-soft/60 px-4 py-2.5 text-xs font-semibold text-crimson-hover">
        Workflow closed:{' '}
        {status === 'cancelled'
          ? 'Request was cancelled prior to repair.'
          : 'Escalated to Towing / Recovery dispatch.'}
      </div>
    )
  }

  const activeIdx = PIPELINE_STEPS.findIndex((s) => s.key === status)

  return (
    <div aria-label="Service request progress" className="mt-4 overflow-x-auto pb-1">
      <ol className="flex min-w-[640px] items-center justify-between gap-1.5">
        {PIPELINE_STEPS.map((step, index) => {
          const isCompleted = activeIdx > index || status === 'completed'
          const isCurrent = activeIdx === index && status !== 'completed'

          return (
            <li
              key={step.key}
              className="flex flex-1 flex-col items-start gap-1.5"
            >
              <div className="flex w-full items-center gap-1.5">
                <span
                  className={[
                    'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold tabular-nums',
                    isCompleted
                      ? 'bg-cat-fuel text-white'
                      : isCurrent
                        ? 'bg-chassis text-white ring-2 ring-cat-tire/30'
                        : 'border border-border-strong bg-porcelain text-ink-subtle',
                  ].join(' ')}
                >
                  {isCompleted ? <Check className="h-3 w-3" /> : index + 1}
                </span>
                {index < PIPELINE_STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={[
                      'h-0.5 flex-1 rounded-full',
                      isCompleted ? 'bg-cat-fuel' : 'bg-border-subtle',
                    ].join(' ')}
                  />
                )}
              </div>
              <span
                className={[
                  'text-[11px] font-semibold',
                  isCurrent
                    ? 'text-chassis'
                    : isCompleted
                      ? 'text-cat-fuel-ink'
                      : 'text-ink-subtle',
                ].join(' ')}
              >
                {step.shortLabel}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function ServiceCategoryPicker({
  categories,
  selectedId,
  onSelect,
}: {
  categories: ServiceCategoryRow[]
  selectedId: string
  onSelect: (categoryId: string) => void
}) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {categories.map((cat) => {
        const isSelected = cat.id === selectedId
        const tokenKey = (
          cat.id in SERVICE_CATEGORY_STYLES ? cat.id : 'other'
        ) as ServiceCategoryTokenKey
        const style = SERVICE_CATEGORY_STYLES[tokenKey]

        return (
          <button
            key={cat.id}
            aria-pressed={isSelected}
            className={[
              'flex min-h-14 cursor-pointer items-start gap-3 rounded-2xl border p-3 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.985]',
              isSelected
                ? style.selectedCardClasses
                : 'border-border-subtle bg-surface hover:border-border-strong',
            ].join(' ')}
            onClick={() => onSelect(cat.id)}
            type="button"
          >
            <span
              className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${style.iconBoxClasses}`}
            >
              <ServiceCategoryIcon category={tokenKey} className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-xs font-bold text-chassis">
                {cat.label}
              </span>
              <span className="mt-0.5 block line-clamp-2 text-[11px] leading-4 text-ink-muted">
                {cat.description}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

export function QuoteVersionCard({ quote }: { quote: DiagnosticQuoteRow }) {
  return (
    <div className="rounded-2xl border border-border-subtle bg-porcelain p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-display text-sm font-bold text-chassis">
            Quotation v{quote.version}
          </span>
          <span className="text-xs text-ink-subtle tabular-nums">
            {formatTimestampShort(quote.created_at)}
          </span>
        </div>
        <StatusBadge tone={getQuoteStatusTone(quote.status)}>
          {formatQuoteStatusLabel(quote.status)}
        </StatusBadge>
      </div>

      {quote.line_items.length > 0 && (
        <ul className="mt-3 divide-y divide-border-subtle rounded-xl border border-border-subtle bg-surface px-3">
          {quote.line_items.map((item, idx) => (
            <li
              key={`${quote.id}-${idx}`}
              className="flex items-center justify-between gap-3 py-2 text-xs"
            >
              <span className="text-chassis">{item.label}</span>
              <span className="font-semibold text-chassis tabular-nums">
                {formatBdtAmount(item.amount, quote.currency)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        <div>
          <dt className="text-ink-subtle">Labor</dt>
          <dd className="font-semibold text-chassis tabular-nums">
            {formatBdtAmount(quote.labor_total, quote.currency)}
          </dd>
        </div>
        <div>
          <dt className="text-ink-subtle">Parts</dt>
          <dd className="font-semibold text-chassis tabular-nums">
            {formatBdtAmount(quote.parts_total, quote.currency)}
          </dd>
        </div>
        <div>
          <dt className="text-ink-subtle">Service fee</dt>
          <dd className="font-semibold text-chassis tabular-nums">
            {formatBdtAmount(quote.service_fee, quote.currency)}
          </dd>
        </div>
        <div>
          <dt className="text-ink-subtle">Total</dt>
          <dd className="font-bold text-chassis tabular-nums">
            {formatBdtAmount(quote.total_amount, quote.currency)}
          </dd>
        </div>
      </dl>

      {quote.mechanic_notes && (
        <p className="mt-2.5 text-xs text-ink-muted">
          <span className="font-semibold text-chassis">Mechanic note:</span>{' '}
          {quote.mechanic_notes}
        </p>
      )}
      {quote.revision_note && (
        <p className="mt-1.5 text-xs text-crimson-hover">
          <span className="font-semibold">Motorist revision note:</span>{' '}
          {quote.revision_note}
        </p>
      )}
    </div>
  )
}

export function WorkspaceErrorBanner({
  message,
  onRetry,
  retrying = false,
}: {
  message: string
  onRetry?: () => void
  retrying?: boolean
}) {
  return (
    <div
      className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-crimson-border bg-crimson-soft p-4 text-xs font-medium text-crimson-hover sm:flex-row sm:items-center"
      role="alert"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <Button
          leadingIcon={<RefreshCw className="h-3.5 w-3.5" />}
          loading={retrying}
          onClick={onRetry}
          size="md"
          variant="secondary"
        >
          Retry
        </Button>
      )}
    </div>
  )
}
