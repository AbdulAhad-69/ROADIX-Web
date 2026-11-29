import {
  CheckIcon,
  ShieldCheckIcon,
  StatusBadge,
} from '../../components/ui/index.ts'
import {
  formatSyntheticBdt,
  type QuoteLineCategory,
  type SyntheticQuotation,
} from './lifecycleModel.ts'

const LINE_CATEGORY_LABELS: Record<QuoteLineCategory, string> = {
  service_charge: 'Service charge',
  labor: 'Labor',
  parts: 'Parts',
  additional: 'Additional',
}

export interface QuotationLedgerProps {
  quotation: SyntheticQuotation
  previousQuotation?: SyntheticQuotation
  supersededHistory?: readonly SyntheticQuotation[]
}

export function QuotationLedger({
  quotation,
  previousQuotation,
  supersededHistory = [],
}: QuotationLedgerProps) {
  const delta = previousQuotation
    ? quotation.total - previousQuotation.total
    : null

  const statusTone =
    quotation.status === 'approved'
      ? 'ready'
      : quotation.status === 'superseded'
        ? 'neutral'
        : 'prototype'

  const statusText =
    quotation.status === 'approved'
      ? `Version ${quotation.version} approved`
      : quotation.status === 'superseded'
        ? `Version ${quotation.version} superseded`
        : `Version ${quotation.version} · Approval required`

  return (
    <div className="space-y-5">
      <div
        className="rounded-3xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6"
        data-active-quote-version={quotation.version}
      >
        <div className="flex flex-col gap-3 border-b border-border-subtle pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-chassis">
              Itemized quotation · Version {quotation.version}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-ink-muted">
              {quotation.currencyNote}
            </p>
          </div>
          <StatusBadge tone={statusTone}>{statusText}</StatusBadge>
        </div>

        {quotation.providerResponseSummary && (
          <div className="mt-4 rounded-2xl border border-cat-tire-border bg-cat-tire-soft/80 px-4 py-3 text-xs leading-5 text-cat-tire-ink sm:text-sm">
            <p className="font-semibold">
              Revised from Version {quotation.version - 1}:{' '}
              {quotation.revisionReasonLabel}
            </p>
            {quotation.revisionNote && (
              <p className="mt-1 text-xs text-cat-tire-ink/90">
                Motorist note: &ldquo;{quotation.revisionNote}&rdquo;
              </p>
            )}
            <p className="mt-1 text-xs text-cat-tire-ink/90">
              {quotation.providerResponseSummary}
            </p>
          </div>
        )}

        <ul className="mt-4 divide-y divide-border-subtle">
          {quotation.items.map((item) => {
            const isRemoved = item.changeTag === 'removed'
            const isAdjusted = item.changeTag === 'adjusted'

            return (
              <li
                key={item.id}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
                      {LINE_CATEGORY_LABELS[item.category]}
                    </span>
                    <span
                      className={[
                        'text-sm font-semibold',
                        isRemoved
                          ? 'text-ink-subtle line-through'
                          : 'text-chassis',
                      ].join(' ')}
                    >
                      {item.label}
                    </span>
                    {isRemoved && (
                      <span className="rounded-full border border-cat-battery-border bg-cat-battery-soft px-2 py-0.5 text-[11px] font-semibold text-cat-battery-ink">
                        Removed in v{quotation.version}
                      </span>
                    )}
                    {isAdjusted && (
                      <span className="rounded-full border border-cat-tire-border bg-cat-tire-soft px-2 py-0.5 text-[11px] font-semibold text-cat-tire-ink">
                        Revised in v{quotation.version}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-5 text-ink-muted">
                    {item.description}
                  </p>
                </div>

                <div className="shrink-0 text-left sm:text-right">
                  <span
                    className={[
                      'font-display text-sm font-bold tabular-nums',
                      isRemoved ? 'text-ink-subtle' : 'text-chassis',
                    ].join(' ')}
                  >
                    {formatSyntheticBdt(item.amount)}
                  </span>
                  <span className="block text-[11px] text-ink-subtle">
                    Synthetic example
                  </span>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-border-subtle bg-porcelain px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-sm font-bold text-chassis">
              Illustrative total (v{quotation.version})
            </p>
            <p className="text-xs text-ink-muted">
              Demonstration figure only — not an actual ROADIX price or charge.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="font-display text-2xl font-extrabold tracking-[-0.02em] text-chassis tabular-nums">
              {formatSyntheticBdt(quotation.total)}
            </p>
            {delta !== null && (
              <p className="text-xs font-semibold text-cat-fuel-ink tabular-nums">
                {delta < 0
                  ? `${formatSyntheticBdt(Math.abs(delta))} lower than v${previousQuotation?.version}`
                  : delta > 0
                    ? `${formatSyntheticBdt(delta)} higher than v${previousQuotation?.version}`
                    : `Same total as v${previousQuotation?.version}`}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-ink-muted">
          <span className="inline-flex items-center gap-1.5 text-cat-fuel-ink">
            {quotation.status === 'approved' ? (
              <CheckIcon className="h-4 w-4 shrink-0" />
            ) : (
              <ShieldCheckIcon className="h-4 w-4 shrink-0" />
            )}
            <span>
              {quotation.status === 'approved'
                ? 'Active quote approved — simulated service unlocked'
                : 'Service commencement stays locked until active quote approval'}
            </span>
          </span>
        </div>
      </div>

      {supersededHistory.length > 0 && (
        <section
          aria-labelledby="revision-history-heading"
          className="rounded-3xl border border-border-subtle bg-porcelain/80 p-5"
          data-revision-history="true"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4
              className="font-display text-sm font-bold text-chassis"
              id="revision-history-heading"
            >
              Preserved quotation history ({supersededHistory.length}{' '}
              {supersededHistory.length === 1 ? 'previous version' : 'previous versions'})
            </h4>
            <StatusBadge tone="neutral">Superseded — archived</StatusBadge>
          </div>

          <div className="mt-3 space-y-3">
            {[...supersededHistory].reverse().map((oldQuote) => (
              <details
                key={oldQuote.version}
                className="rounded-2xl border border-border-subtle bg-surface px-4 py-3"
              >
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-ink-muted">
                    Quotation v{oldQuote.version}{' '}
                    <span className="font-normal text-ink-subtle">
                      (superseded — prior approval invalidated)
                    </span>
                  </span>
                  <span className="font-display text-sm font-bold text-ink-subtle line-through tabular-nums">
                    {formatSyntheticBdt(oldQuote.total)}
                  </span>
                </summary>
                <ul className="mt-3 divide-y divide-border-subtle border-t border-border-subtle pt-2 text-xs">
                  {oldQuote.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-2 text-ink-muted"
                    >
                      <span>{item.label}</span>
                      <span className="font-semibold tabular-nums">
                        {formatSyntheticBdt(item.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
