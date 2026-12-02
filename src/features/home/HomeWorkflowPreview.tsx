import { useState } from 'react'
import { CheckCircle2, Lock, ShieldCheck, Wrench } from 'lucide-react'
import opsCorridorArtwork from '../../assets/roadix-ops-corridor.webp'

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
      className="roadix-ops-grid border-y border-slate-800 bg-chassis text-white"
      id="workflow"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-red-400">
            End-to-End Lifecycle
          </p>
          <h2
            className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl"
            id="workflow-heading"
          >
            How every ROADIX request moves safely
          </h2>
          <p className="mt-2.5 text-sm leading-6 text-slate-300 sm:text-base">
            Explore the four operational phases enforced by ROADIX Web SQL state
            transitions from intake to completion.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col gap-2.5 lg:col-span-5" role="tablist" aria-label="ROADIX workflow stages">
            {WORKFLOW_STEPS.map((step) => {
              const isSelected = step.id === activeStep.id
              return (
                <button
                  key={step.id}
                  aria-selected={isSelected}
                  className={[
                    'cursor-pointer rounded-2xl border p-4 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.99]',
                    isSelected
                      ? 'border-crimson/70 bg-white/10 ring-1 ring-crimson/40'
                      : 'border-slate-800 bg-chassis-soft/70 hover:border-slate-700 hover:bg-chassis-soft',
                  ].join(' ')}
                  onClick={() => setSelectedId(step.id)}
                  role="tab"
                  type="button"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-red-300 tabular-nums">
                      PHASE {step.stepNumber}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {step.actor}
                    </span>
                  </div>
                  <p className="mt-1 font-display text-base font-bold text-white">
                    {step.title}
                  </p>
                </button>
              )
            })}
          </div>

          <div
            className="flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-700/80 bg-chassis-soft/90 shadow-[0_24px_50px_-16px_rgba(0,0,0,0.6)] lg:col-span-7"
            role="tabpanel"
          >
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-600 bg-chassis px-3 py-1 text-xs font-semibold text-slate-200">
                  <Wrench className="h-3.5 w-3.5 text-amber-400" />
                  <span>{activeStep.actor}</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {activeStep.dbStates.map((st) => (
                    <code
                      key={st}
                      className="rounded-lg border border-slate-700 bg-chassis px-2 py-0.5 font-mono text-[11px] font-semibold text-[#34D399]"
                    >
                      {st}
                    </code>
                  ))}
                </div>
              </div>

              <h3 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.02em] text-white">
                {activeStep.stepNumber}. {activeStep.title}
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-300">
                {activeStep.summary}
              </p>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-slate-700 bg-chassis/80 p-3.5 text-xs leading-5 text-slate-200">
                {activeStep.id === 'approval' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
                ) : activeStep.id === 'quote' ? (
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                ) : (
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
                )}
                <span>{activeStep.guarantee}</span>
              </div>
            </div>

            <div className="border-t border-slate-800 bg-chassis">
              <img
                alt="Evening expressway corridor visualizing verified roadside dispatch coverage"
                className="block aspect-[16/9] max-h-56 w-full object-cover object-center"
                height="720"
                src={opsCorridorArtwork}
                width="1280"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
