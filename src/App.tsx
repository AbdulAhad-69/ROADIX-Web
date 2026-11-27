import { useCallback, useState } from 'react'
import dispatchArtwork from './assets/roadix-dispatch-artwork.webp'
import {
  CategoryBadge,
  LocationPinIcon,
  PrototypeNotice,
  SectionHeader,
  ShieldCheckIcon,
  SiteFooter,
  SiteHeader,
  StatusBadge,
  VehicleTypeIcon,
} from './components/ui/index.ts'
import {
  MotoristIntakeFlow,
  type IntakeFlowStep,
} from './features/motorist-intake/MotoristIntakeFlow.tsx'
import {
  EMPTY_DRAFT,
  getBreakdownCategoryLabel,
  getVehicleTypeLabel,
  type MotoristRequestDraft,
} from './features/motorist-intake/types.ts'

const ROADIX_FLOW_PRINCIPLES = [
  {
    title: 'Guest entry without login friction',
    detail:
      'Stranded motorists can describe their breakdown immediately without creating an account first.',
  },
  {
    title: 'Verified nearby responders',
    detail:
      'Planned dispatch matches only verified, available mechanics suited to your vehicle and fault.',
  },
  {
    title: 'Itemized quote approval before repair',
    detail:
      'Work starts only after you explicitly review and approve the current itemized labor and parts quote.',
  },
] as const

function App() {
  const [liveDraft, setLiveDraft] = useState<MotoristRequestDraft>(EMPTY_DRAFT)
  const [liveStep, setLiveStep] = useState<IntakeFlowStep>('form')

  const handleFlowStateChange = useCallback(
    (nextDraft: MotoristRequestDraft, nextStep: IntakeFlowStep) => {
      setLiveDraft(nextDraft)
      setLiveStep(nextStep)
    },
    [],
  )

  const hasSelections =
    Boolean(liveDraft.vehicleType) ||
    Boolean(liveDraft.breakdownCategory) ||
    Boolean(liveDraft.locationDescription.trim())

  return (
    <div
      className="flex min-h-screen flex-col bg-porcelain text-chassis"
      id="top"
    >
      <SiteHeader />

      <main
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-9 lg:px-8"
        id="main-content"
      >
        <PrototypeNotice className="mb-6 lg:mb-8" />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-8 xl:gap-10">
          <div className="lg:col-span-8">
            <MotoristIntakeFlow onStateChange={handleFlowStateChange} />
          </div>

          <aside
            aria-label="ROADIX visual context and live draft summary"
            className="space-y-6 lg:sticky lg:top-24 lg:col-span-4"
          >
            <div className="overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-[var(--shadow-card)]">
              <img
                alt="Editorial illustration of a highway interchange with a crimson roadside assistance beacon and approaching responder"
                className="block aspect-[4/3] w-full object-cover"
                height="840"
                src={dispatchArtwork}
                width="1120"
              />
            </div>

            <section
              aria-labelledby="draft-snapshot-heading"
              className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)]"
            >
              <div className="flex items-center justify-between gap-3">
                <h2
                  className="font-display text-base font-bold tracking-[-0.015em] text-chassis"
                  id="draft-snapshot-heading"
                >
                  Live draft summary
                </h2>
                <StatusBadge
                  tone={liveStep === 'preview_ready' ? 'prototype' : 'neutral'}
                >
                  {liveStep === 'form'
                    ? 'Drafting'
                    : liveStep === 'review'
                      ? 'In review'
                      : 'Local preview'}
                </StatusBadge>
              </div>

              {hasSelections ? (
                <dl className="mt-4 space-y-3 border-t border-border-subtle pt-4 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-xs font-medium text-ink-subtle">
                      Vehicle
                    </dt>
                    <dd className="flex items-center gap-1.5 font-semibold text-chassis">
                      {liveDraft.vehicleType ? (
                        <>
                          <VehicleTypeIcon
                            className="h-4 w-4 text-chassis-soft"
                            vehicleType={liveDraft.vehicleType}
                          />
                          <span>
                            {getVehicleTypeLabel(liveDraft.vehicleType)}
                          </span>
                        </>
                      ) : (
                        <span className="font-normal text-ink-subtle">
                          Not selected
                        </span>
                      )}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-xs font-medium text-ink-subtle">
                      Service
                    </dt>
                    <dd>
                      {liveDraft.breakdownCategory ? (
                        <CategoryBadge
                          category={liveDraft.breakdownCategory}
                          label={getBreakdownCategoryLabel(
                            liveDraft.breakdownCategory,
                          )}
                        />
                      ) : (
                        <span className="text-xs text-ink-subtle">
                          Not selected
                        </span>
                      )}
                    </dd>
                  </div>

                  <div className="border-t border-border-subtle pt-3">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-subtle">
                      <LocationPinIcon className="h-3.5 w-3.5 text-crimson" />
                      <span>Location note</span>
                    </dt>
                    <dd className="mt-1 line-clamp-2 text-xs leading-5 text-chassis">
                      {liveDraft.locationDescription.trim() ||
                        'Enter your road or landmark on the form.'}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-3 border-t border-border-subtle pt-3 text-xs leading-5 text-ink-muted">
                  Select a vehicle type, breakdown category, and manual location
                  to see your local request draft assemble here in real time.
                </p>
              )}
            </section>

            <section
              aria-labelledby="how-roadix-works-heading"
              className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)]"
              id="roadix-overview"
            >
              <SectionHeader
                as="h2"
                id="how-roadix-works-heading"
                title="Built for roadside clarity"
              />
              <ul className="mt-4 space-y-4 border-t border-border-subtle pt-4">
                {ROADIX_FLOW_PRINCIPLES.map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cat-fuel-soft text-cat-fuel">
                      <ShieldCheckIcon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-display text-sm font-bold text-chassis">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-ink-muted">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

export default App
