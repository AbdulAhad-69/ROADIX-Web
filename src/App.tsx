import { useCallback, useState } from 'react'
import dispatchArtwork from './assets/roadix-dispatch-artwork.webp'
import {
  CategoryBadge,
  LocationPinIcon,
  PrototypeNotice,
  ShieldCheckIcon,
  SiteFooter,
  SiteHeader,
  StatusBadge,
  VehicleTypeIcon,
} from './components/ui/index.ts'
import { HeroSection } from './features/home/HeroSection.tsx'
import { HowItWorksSection } from './features/home/HowItWorksSection.tsx'
import { QuoteTransparencySection } from './features/home/QuoteTransparencySection.tsx'
import { ServiceDiscoverySection } from './features/home/ServiceDiscoverySection.tsx'
import {
  MotoristIntakeFlow,
  type IntakeFlowStep,
} from './features/motorist-intake/MotoristIntakeFlow.tsx'
import { RequestLifecycleDemo } from './features/request-lifecycle/RequestLifecycleDemo.tsx'
import {
  EMPTY_DRAFT,
  getBreakdownCategoryLabel,
  getVehicleTypeLabel,
  type BreakdownCategoryId,
  type MotoristRequestDraft,
} from './features/motorist-intake/types.ts'

const INTAKE_BOUNDARY_NOTES = [
  {
    title: 'Guest entry without login wall',
    detail:
      'Describe your vehicle, breakdown category, and manual location directly in the browser.',
  },
  {
    title: 'Validation & error recovery active',
    detail:
      'Required checks, field recovery links, and simulated error recovery run locally.',
  },
  {
    title: 'Live dispatch not connected yet',
    detail:
      'Maps, geolocation, Supabase persistence, mechanic dispatch, and payments remain deferred.',
  },
] as const

function scrollToSection(sectionId: string) {
  const el = document.getElementById(sectionId)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function App() {
  const [liveDraft, setLiveDraft] = useState<MotoristRequestDraft>(EMPTY_DRAFT)
  const [liveStep, setLiveStep] = useState<IntakeFlowStep>('form')
  const [preselectedCategory, setPreselectedCategory] =
    useState<BreakdownCategoryId | null>(null)
  const [preselectionToken, setPreselectionToken] = useState(0)
  const [lifecycleDraft, setLifecycleDraft] =
    useState<MotoristRequestDraft | null>(null)
  const [lifecycleLaunchToken, setLifecycleLaunchToken] = useState(0)

  const handleFlowStateChange = useCallback(
    (nextDraft: MotoristRequestDraft, nextStep: IntakeFlowStep) => {
      setLiveDraft(nextDraft)
      setLiveStep(nextStep)
    },
    [],
  )

  const handleSelectServiceFromDiscovery = useCallback(
    (category: BreakdownCategoryId) => {
      setPreselectedCategory(category)
      setPreselectionToken((token) => token + 1)
      scrollToSection('request-intake-section')
    },
    [],
  )

  const handleStartRequest = useCallback(() => {
    scrollToSection('request-intake-section')
  }, [])

  const handleBrowseServices = useCallback(() => {
    scrollToSection('services')
  }, [])

  const handleLaunchLifecycle = useCallback((draft: MotoristRequestDraft) => {
    setLifecycleDraft({ ...draft })
    setLifecycleLaunchToken((token) => token + 1)
    scrollToSection('lifecycle-demo')
  }, [])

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

      <main className="flex-1" id="main-content">
        <HeroSection
          onBrowseServices={handleBrowseServices}
          onStartRequest={handleStartRequest}
        />

        <ServiceDiscoverySection
          onSelectService={handleSelectServiceFromDiscovery}
          selectedCategory={liveDraft.breakdownCategory}
        />

        <HowItWorksSection />

        <QuoteTransparencySection />

        <section
          aria-labelledby="intake-heading"
          className="border-t border-border-subtle bg-surface py-14 sm:py-20"
          id="request-intake-section"
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <PrototypeNotice className="mb-8" />

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-8 xl:gap-10">
              <div className="lg:col-span-8">
                <MotoristIntakeFlow
                  onLaunchLifecycle={handleLaunchLifecycle}
                  onStateChange={handleFlowStateChange}
                  preselectedCategory={preselectedCategory}
                  preselectionToken={preselectionToken}
                />
              </div>

              <aside
                aria-label="ROADIX visual context and live draft summary"
                className="space-y-6 lg:sticky lg:top-24 lg:col-span-4"
              >
                <div className="overflow-hidden rounded-3xl border border-border-subtle bg-porcelain shadow-[var(--shadow-card)]">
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
                  className="rounded-3xl border border-border-subtle bg-porcelain/70 p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3
                      className="font-display text-base font-bold tracking-[-0.015em] text-chassis"
                      id="draft-snapshot-heading"
                    >
                      Live draft summary
                    </h3>
                    <StatusBadge
                      tone={
                        liveStep === 'preview_ready' ? 'prototype' : 'neutral'
                      }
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
                      Select a service card above or fill out the intake form to
                      see your local request draft assemble here in real time.
                    </p>
                  )}
                </section>

                <section
                  aria-labelledby="prototype-boundaries-heading"
                  className="rounded-3xl border border-border-subtle bg-porcelain/70 p-6"
                >
                  <h3
                    className="font-display text-base font-bold tracking-[-0.015em] text-chassis"
                    id="prototype-boundaries-heading"
                  >
                    Milestone 3 scope boundary
                  </h3>
                  <ul className="mt-4 space-y-3.5 border-t border-border-subtle pt-4">
                    {INTAKE_BOUNDARY_NOTES.map((item) => (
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
          </div>
        </section>

        <RequestLifecycleDemo
          launchToken={lifecycleLaunchToken}
          onEditIntakeDraft={handleStartRequest}
          submittedDraft={lifecycleDraft}
        />
      </main>

      <SiteFooter />
    </div>
  )
}

export default App
