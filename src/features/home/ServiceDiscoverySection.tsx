import {
  ArrowRightIcon,
  CategoryIconTile,
  CheckIcon,
  SectionHeader,
  StatusBadge,
} from '../../components/ui/index.ts'
import { SERVICE_CATEGORY_STYLES } from '../../design-system/tokens.ts'
import {
  BREAKDOWN_CATEGORIES,
  type BreakdownCategoryId,
} from '../motorist-intake/types.ts'

const SERVICE_DISCOVERY_DETAILS: Record<
  BreakdownCategoryId,
  {
    tag: string
    summary: string
    examples: string
  }
> = {
  battery_electrical: {
    tag: 'Electrical',
    summary: 'Jump-start support, dead battery checks, and electrical faults.',
    examples: 'No crank · Starter click · Dim lights',
  },
  puncture: {
    tag: 'Tire care',
    summary: 'Flat tire change, spare-wheel fitting, and valve or rim checks.',
    examples: 'Blowout · Slow leak · Lug nut stuck',
  },
  overheating_engine: {
    tag: 'Priority check',
    summary: 'Coolant overheating inspection, stalls, and sudden warning lights.',
    examples: 'Steam · Temperature spike · Engine stall',
  },
  fuel: {
    tag: 'Fuel rescue',
    summary: 'Stranded out-of-fuel roadside assistance to get moving safely.',
    examples: 'Empty tank · Fuel delivery check',
  },
  towing: {
    tag: 'Recovery',
    summary: 'Safe recovery transport when a vehicle cannot be repaired curbside.',
    examples: 'Immobilized vehicle · Workshop recovery',
  },
  other: {
    tag: 'Diagnostics',
    summary: 'Brake, belt, steering, or unlisted mechanical faults on the road.',
    examples: 'Unusual noise · Brake warning · Diagnostic check',
  },
}

export interface ServiceDiscoverySectionProps {
  selectedCategory: BreakdownCategoryId | ''
  onSelectService: (category: BreakdownCategoryId) => void
}

export function ServiceDiscoverySection({
  selectedCategory,
  onSelectService,
}: ServiceDiscoverySectionProps) {
  return (
    <section
      aria-labelledby="services-heading"
      className="border-y border-border-subtle bg-surface py-14 sm:py-20"
      id="services"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          as="h2"
          description="Each breakdown category carries its own semantic color and icon across ROADIX. Choose what happened to preselect it directly in your request draft below."
          id="services-heading"
          title="Select the roadside service you need"
          trailing={<StatusBadge tone="neutral">6 breakdown categories</StatusBadge>}
        />

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3 lg:gap-5">
          {BREAKDOWN_CATEGORIES.map((category) => {
            const style = SERVICE_CATEGORY_STYLES[category.id]
            const details = SERVICE_DISCOVERY_DETAILS[category.id]
            const isSelected = selectedCategory === category.id

            return (
              <button
                key={category.id}
                aria-pressed={isSelected}
                className={[
                  'group flex min-h-[196px] cursor-pointer flex-col justify-between rounded-3xl border p-6 text-left transition-[background-color,border-color,box-shadow,transform] duration-150 ease-[var(--ease-roadix)] hover:-translate-y-0.5 active:scale-[0.99]',
                  isSelected
                    ? [style.selectedCardClasses, 'shadow-[var(--shadow-card-hover)]'].join(' ')
                    : 'border-border-subtle bg-porcelain/55 hover:border-border-strong hover:bg-surface hover:shadow-[var(--shadow-card)]',
                ].join(' ')}
                data-service-card={category.id}
                onClick={() => onSelectService(category.id)}
                type="button"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <CategoryIconTile
                      category={category.id}
                      className="h-11 w-11 rounded-2xl"
                    />
                    {isSelected ? (
                      <span
                        className={[
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                          style.selectedPillClasses,
                        ].join(' ')}
                      >
                        <CheckIcon className="h-3 w-3" />
                        <span>In draft</span>
                      </span>
                    ) : (
                      <span
                        className={[
                          'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                          style.badgeClasses,
                        ].join(' ')}
                      >
                        {details.tag}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 font-display text-lg font-bold tracking-[-0.02em] text-chassis">
                    {category.label}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-ink-muted">
                    {details.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-border-subtle/80 pt-4">
                  <span className="truncate text-xs font-medium text-ink-subtle">
                    {details.examples}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-display text-xs font-bold text-chassis transition-[transform] duration-150 group-hover:translate-x-0.5">
                    <span>{isSelected ? 'Continue' : 'Preselect'}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
