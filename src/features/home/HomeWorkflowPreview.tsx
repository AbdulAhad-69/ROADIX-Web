import { useState } from 'react'
import { CheckCircle2, Lock, ShieldCheck, Wrench } from 'lucide-react'
import opsCorridorLightArtwork from '../../assets/roadix-corridor-light.webp'

interface WorkflowStep {
  id: string
  stepNumber: string
  title: string
  summary: string
  dbStates: string[]
  actor: string
  guarantee: string
}

const WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    id: 'intake',
    stepNumber: '01',
    title: 'Submit Breakdown',
    summary:
      'A motorist selects one of 6 verified breakdown categories, attaches a saved vehicle, describes the location and landmarks, and creates a persistent request.',
    dbStates: ['requested'],
    actor: 'Motorist Portal',
    guarantee: 'RLS restricts request creation strictly to the authenticated owner.',
  },
  {
    id: 'dispatch',
    stepNumber: '02',
    title: 'Verified Assignment',
    summary:
      'Admin-verified, On-Duty mechanics inspect the open dispatch queue, accept the job via a concurrency-safe RPC, and progress status en route to arrival.',
    dbStates: ['assigned', 'en_route', 'arrived'],
    actor: 'Field Mechanic Console',
    guarantee: 'Unverified mechanics stay locked out at PostgreSQL trigger and RPC level.',
  },
  {
    id: 'quote',
    stepNumber: '03',
    title: 'Itemized Quotation',
    summary:
      'After diagnosing on site, the mechanic submits an itemized BDT breakdown covering labor, parts, and service fees while repair remains locked.',
    dbStates: ['diagnosing', 'quote_pending'],
    actor: 'Diagnostic Quote Ledger',
    guarantee: 'Previous quote versions stay immutable for complete revision auditability.',
  },
  {
    id: 'approval',
    stepNumber: '04',
    title: 'Approval & Service',
    summary:
      'The motorist explicitly approves the active quotation (or requests a revision with notes). Only after approval does servicing unlock through completion.',
    dbStates: ['quote_approved', 'servicing', 'completed'],
    actor: 'Motorist & Mechanic Sync',
    guarantee: 'Database state validation blocks entering servicing without quote approval.',
  },
]

export function HomeWorkflowPreview() {
  const [selectedId, setSelectedId] = useState<string>(WORKFLOW_STEPS[0].id)
  const activeStep =
    WORKFLOW_STEPS.find((step) => step.id === selectedId) ?? WORKFLOW_STEPS[0]

  return (
    <section
      aria-labelledby="workflow-heading"
      className="roadix-light-grid border-y border-border-subtle bg-white text-chassis"
      id="workflow"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-crimson">
            End-to-End Lifecycle
          </p>
          <h2
            className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis sm:text-4xl"
            id="workflow-heading"
          >
            How every ROADIX request moves safely
          </h2>
          <p className="mt-2.5 text-sm leading-6 text-ink-muted sm:text-base">
            Explore the four operational phases enforced by ROADIX Web SQL state
            transitions from intake to completion.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          <div
            aria-label="ROADIX workflow stages"
            className="flex flex-col gap-3 lg:col-span-5"
            role="tablist"
          >
            {WORKFLOW_STEPS.map((step) => {
              const isSelected = step.id === activeStep.id
              return (
                <button
                  key={step.id}
                  aria-controls="workflow-step-panel"
                  aria-selected={isSelected}
                  className={[
                    'cursor-pointer rounded-2xl border p-4 text-left transition-[background-color,border-color,box-shadow,transform] duration-150 active:scale-[0.99]',
                    isSelected
                      ? 'border-crimson/55 bg-crimson-soft/35 shadow-[var(--shadow-card)] ring-1 ring-crimson/20'
                      : 'border-border-subtle bg-porcelain/75 hover:border-border-strong hover:bg-white',
                  ].join(' ')}
                  id={`workflow-tab-${step.id}`}
                  onClick={() => setSelectedId(step.id)}
                  role="tab"
                  type="button"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={[
                        'font-mono text-xs font-bold tabular-nums',
                        isSelected ? 'text-crimson' : 'text-ink-subtle',
                      ].join(' ')}
                    >
                      PHASE {step.stepNumber}
                    </span>
                    <span className="rounded-full border border-border-subtle bg-white px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
                      {step.actor}
                    </span>
                  </div>
                  <p className="mt-1.5 font-display text-base font-bold text-chassis">
                    {step.title}
                  </p>
                </button>
              )
            })}
          </div>

          <div
            aria-labelledby={`workflow-tab-${activeStep.id}`}
            className="flex flex-col justify-between overflow-hidden rounded-3xl border border-border-subtle bg-porcelain/60 shadow-[var(--shadow-card)] lg:col-span-7"
            id="workflow-step-panel"
            role="tabpanel"
          >
            <div key={activeStep.id} className="roadix-step-enter bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cat-battery-border bg-cat-battery-soft px-3 py-1 text-xs font-semibold text-cat-battery-ink">
                  <Wrench className="h-3.5 w-3.5" />
                  <span>{activeStep.actor}</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {activeStep.dbStates.map((st) => (
                    <code
                      key={st}
                      className="rounded-lg border border-cat-fuel-border bg-cat-fuel-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-cat-fuel-ink"
                    >
                      {st}
                    </code>
                  ))}
                </div>
              </div>

              <h3 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.02em] text-chassis">
                {activeStep.stepNumber}. {activeStep.title}
              </h3>

              <p className="mt-3 text-sm leading-6 text-ink-muted">
                {activeStep.summary}
              </p>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-border-subtle bg-porcelain p-3.5 text-xs leading-5 text-chassis-soft">
                {activeStep.id === 'approval' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cat-fuel" />
                ) : activeStep.id === 'quote' ? (
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-cat-battery" />
                ) : (
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cat-tire" />
                )}
                <span>{activeStep.guarantee}</span>
              </div>
            </div>

            <div className="border-t border-border-subtle bg-porcelain">
              <img
                alt="Daylight isometric highway interchange showing coordinated roadside dispatch corridors"
                className="block aspect-[16/9] max-h-60 w-full object-cover object-center"
                height="720"
                loading="lazy"
                src={opsCorridorLightArtwork}
                width="1280"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
