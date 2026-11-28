import cutawayArtwork from '../../assets/roadix-diagnostics-cutaway.webp'
import {
  CheckIcon,
  SectionHeader,
  ShieldCheckIcon,
  StatusBadge,
} from '../../components/ui/index.ts'

const QUOTE_STRUCTURE_ROWS = [
  {
    item: 'Diagnostic inspection',
    description: 'On-site fault verification and safety assessment',
    value: 'Itemized on-site',
  },
  {
    item: 'Labor & repair work',
    description: 'Clear breakdown of mechanical operations required',
    value: 'Itemized on-site',
  },
  {
    item: 'Parts & materials',
    description: 'Listed separately when replacement components are needed',
    value: 'Only if required',
  },
] as const

const QUOTE_SAFEGUARDS = [
  'Repair work stays locked until you approve the active quote version.',
  'If the mechanic revises scope or parts, prior approval is invalidated automatically.',
  'No fabricated estimates or live payment gateways are connected in this front-end milestone.',
] as const

export function QuoteTransparencySection() {
  return (
    <section
      aria-labelledby="quote-standard-heading"
      className="bg-porcelain py-16 sm:py-22"
      id="quote-standard"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-[var(--shadow-card)]">
              <img
                alt="Technical cutaway illustration of a passenger car and motorcycle beside roadside diagnostic tools including a battery jump-starter, tire pressure gauge, lug wrench, and safety beacon"
                className="block aspect-[4/3] w-full object-cover"
                height="840"
                src={cutawayArtwork}
                width="1120"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <SectionHeader
              as="h2"
              description="Roadside price disputes happen when work begins before costs are clear. ROADIX is designed around an explicit quotation gate so you stay in control before any tool touches your vehicle."
              id="quote-standard-heading"
              title="No repair starts before you approve the quote"
            />

            <div className="mt-7 rounded-3xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
                <p className="font-display text-sm font-bold text-chassis">
                  Itemized quote structure
                </p>
                <StatusBadge tone="prototype">
                  Illustrative — no live pricing
                </StatusBadge>
              </div>

              <dl className="divide-y divide-border-subtle">
                {QUOTE_STRUCTURE_ROWS.map((row) => (
                  <div
                    key={row.item}
                    className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <div>
                      <dt className="text-sm font-semibold text-chassis">
                        {row.item}
                      </dt>
                      <dd className="text-xs leading-5 text-ink-muted">
                        {row.description}
                      </dd>
                    </div>
                    <dd className="shrink-0 font-display text-xs font-bold text-ink-muted">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-cat-fuel-border bg-cat-fuel-soft px-4 py-3">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-cat-fuel-ink sm:text-sm">
                  <ShieldCheckIcon className="h-4 w-4 shrink-0" />
                  <span>Approval gate enforced before servicing</span>
                </span>
                <span className="text-xs font-semibold text-cat-fuel-ink">
                  Motorist sign-off required
                </span>
              </div>
            </div>

            <ul className="mt-6 space-y-2.5">
              {QUOTE_SAFEGUARDS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm leading-6 text-ink-muted"
                >
                  <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cat-tire-soft text-cat-tire">
                    <CheckIcon className="h-3 w-3" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
