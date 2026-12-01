import { useEffect, useRef, useState } from 'react'
import quotePrecisionArtwork from '../../assets/roadix-quote-precision.webp'
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  Button,
  CategoryBadge,
  CheckIcon,
  FormField,
  LocationPinIcon,
  SectionHeader,
  ShieldCheckIcon,
  StatusBadge,
  TextArea,
  VehicleTypeIcon,
} from '../../components/ui/index.ts'
import {
  getBreakdownCategoryLabel,
  getVehicleTypeLabel,
  type MotoristRequestDraft,
} from '../motorist-intake/types.ts'
import { QuotationLedger } from './QuotationLedger.tsx'
import {
  LIFECYCLE_STAGES,
  REVISION_REASONS,
  SAMPLE_SYNTHETIC_DRAFT,
  approveActiveQuotation,
  canEnterStage,
  createLifecycleState,
  formatSyntheticBdt,
  getActiveQuotation,
  getSupersededQuotations,
  requestQuotationRevision,
  transitionLifecycleStage,
  type LifecycleStageId,
  type LifecycleState,
  type RevisionReasonId,
} from './lifecycleModel.ts'

export interface RequestLifecycleDemoProps {
  submittedDraft: MotoristRequestDraft | null
  launchToken: number
  onEditIntakeDraft: () => void
}

const SIMULATED_TRANSITION_MS = 350

export function RequestLifecycleDemo({
  submittedDraft,
  launchToken,
  onEditIntakeDraft,
}: RequestLifecycleDemoProps) {
  const [lifecycle, setLifecycle] = useState<LifecycleState | null>(null)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [stageError, setStageError] = useState<string | null>(null)

  // Stage 5 decision controls
  const [decisionMode, setDecisionMode] = useState<'approve' | 'revise'>(
    'approve',
  )
  const [approvalChecked, setApprovalChecked] = useState(false)
  const [simulateApprovalError, setSimulateApprovalError] = useState(false)
  const [revisionReason, setRevisionReason] = useState<RevisionReasonId | ''>(
    '',
  )
  const [revisionNote, setRevisionNote] = useState('')

  const stageHeadingRef = useRef<HTMLHeadingElement | null>(null)
  const timerRef = useRef<number | null>(null)
  const lastLaunchTokenRef = useRef<number>(0)

  useEffect(() => {
    if (
      submittedDraft &&
      launchToken > 0 &&
      launchToken !== lastLaunchTokenRef.current
    ) {
      lastLaunchTokenRef.current = launchToken
      setLifecycle(createLifecycleState(submittedDraft, 'motorist_form'))
      setStageError(null)
      setDecisionMode('approve')
      setApprovalChecked(false)
      setSimulateApprovalError(false)
      setRevisionReason('')
      setRevisionNote('')
    }
  }, [submittedDraft, launchToken])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  function handleLoadSampleDraft() {
    setLifecycle(createLifecycleState(SAMPLE_SYNTHETIC_DRAFT, 'synthetic_sample'))
    setStageError(null)
    setDecisionMode('approve')
    setApprovalChecked(false)
    setSimulateApprovalError(false)
    setRevisionReason('')
    setRevisionNote('')
  }

  function handleResetLifecycle() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setIsTransitioning(false)
    setStageError(null)
    setDecisionMode('approve')
    setApprovalChecked(false)
    setSimulateApprovalError(false)
    setRevisionReason('')
    setRevisionNote('')
    setLifecycle(null)
  }

  function moveStage(target: LifecycleStageId, withBriefDelay = false) {
    if (!lifecycle || isTransitioning) {
      return
    }
    setStageError(null)

    const applyMove = () => {
      setLifecycle((current) => {
        if (!current) return current
        const result = transitionLifecycleStage(current, target)
        if (result.error) {
          setStageError(result.error)
          return current
        }
        window.requestAnimationFrame(() => {
          stageHeadingRef.current?.focus()
        })
        return result.state
      })
    }

    if (withBriefDelay) {
      setIsTransitioning(true)
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null
        setIsTransitioning(false)
        applyMove()
      }, SIMULATED_TRANSITION_MS)
      return
    }

    applyMove()
  }

  function handleApproveQuote() {
    if (!lifecycle || isTransitioning) {
      return
    }
    setStageError(null)

    if (!approvalChecked) {
      const check = approveActiveQuotation(lifecycle, false)
      setStageError(check.error)
      return
    }

    setIsTransitioning(true)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      setIsTransitioning(false)

      if (simulateApprovalError) {
        setStageError(
          'Simulated verification error: could not confirm quotation approval. Your draft and revision history are preserved—turn off the error toggle and try again.',
        )
        return
      }

      setLifecycle((current) => {
        if (!current) return current
        const result = approveActiveQuotation(current, true)
        if (result.error) {
          setStageError(result.error)
          return current
        }
        window.requestAnimationFrame(() => {
          stageHeadingRef.current?.focus()
        })
        return result.state
      })
    }, SIMULATED_TRANSITION_MS)
  }

  function handleSubmitRevision() {
    if (!lifecycle || isTransitioning) {
      return
    }
    setStageError(null)

    const result = requestQuotationRevision(
      lifecycle,
      revisionReason,
      revisionNote,
    )
    if (result.error) {
      setStageError(result.error)
      return
    }

    setLifecycle(result.state)
    setApprovalChecked(false)
    setRevisionReason('')
    setRevisionNote('')
    setDecisionMode('approve')
  }

  const activeStageMeta = lifecycle
    ? (LIFECYCLE_STAGES.find((s) => s.id === lifecycle.stage) ??
      LIFECYCLE_STAGES[0])
    : null

  const activeQuotation = lifecycle ? getActiveQuotation(lifecycle) : null
  const supersededHistory = lifecycle
    ? getSupersededQuotations(lifecycle)
    : []
  const previousQuotation =
    supersededHistory.length > 0
      ? supersededHistory[supersededHistory.length - 1]
      : undefined

  return (
    <section
      aria-labelledby="lifecycle-demo-heading"
      className="scroll-mt-16 border-t border-border-subtle bg-porcelain py-16 sm:py-22"
      id="lifecycle-demo"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            as="h2"
            description="Step through the post-intake ROADIX lifecycle—from simulated dispatch search and an illustrative provider profile through itemized quotation review, revision history, approval lock, and simulated service commencement."
            id="lifecycle-demo-heading"
            title="Interactive request lifecycle & quote approval demo"
          />
          <StatusBadge className="self-start lg:self-auto" tone="prototype">
            Synthetic walkthrough — local state only
          </StatusBadge>
        </div>

        <div aria-live="polite" className="sr-only" data-lifecycle-announcement="">
          {lifecycle?.announcement ?? ''}
        </div>

        {!lifecycle ? (
          <div
            className="mt-8 grid grid-cols-1 items-center gap-8 rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 lg:grid-cols-12 lg:gap-10"
            data-lifecycle-empty="true"
          >
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-border-subtle bg-porcelain">
                <img
                  alt="Editorial precision still life of a diagnostic dial gauge, slate vernier caliper, wrench, and emerald verification seal"
                  className="block aspect-[4/3] w-full object-cover"
                  height="840"
                  src={quotePrecisionArtwork}
                  width="1120"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <StatusBadge tone="neutral">No active walkthrough yet</StatusBadge>
              <h3 className="mt-4 font-display text-xl font-bold tracking-[-0.025em] text-chassis sm:text-2xl">
                Launch the 6-stage lifecycle with your draft or a synthetic sample
              </h3>
              <p className="mt-2.5 max-w-[58ch] text-sm leading-6 text-ink-muted sm:text-[15px]">
                Complete Step 3 in the motorist request intake above to carry
                your own vehicle, breakdown category, and location into this
                demonstration—or load a synthetic Dhaka sample immediately. No
                real dispatch, tracking, or payment occurs.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  onClick={handleLoadSampleDraft}
                  trailingIcon={<ArrowRightIcon className="h-4 w-4" />}
                  variant="emergency"
                >
                  Load synthetic sample request
                </Button>
                <Button onClick={onEditIntakeDraft} variant="secondary">
                  Complete your own intake draft
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-6" data-lifecycle-stage={lifecycle.stage}>
            {/* Synthetic warning strip + compact intake context */}
            <div className="flex flex-col gap-3 rounded-2xl border border-cat-battery-border bg-cat-battery-soft/90 px-4 py-3.5 text-cat-battery-ink lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge tone="prototype">Synthetic prototype</StatusBadge>
                <span className="text-xs font-semibold sm:text-sm">
                  Simulated lifecycle only — no real mechanic, live GPS,
                  communication, or payment is connected.
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                <span className="rounded-lg bg-surface/80 px-2.5 py-1 font-display font-bold text-chassis tabular-nums">
                  {lifecycle.intake.referenceId}
                </span>
                <button
                  className="cursor-pointer rounded-lg border border-cat-battery-border bg-surface px-3 py-1 font-semibold text-chassis transition-[background-color] duration-150 hover:bg-surface-subtle"
                  onClick={handleResetLifecycle}
                  type="button"
                >
                  Reset demo
                </button>
              </div>
            </div>

            {/* 6-Stage Responsive Progress Navigator */}
            <nav aria-label="Synthetic request lifecycle stages">
              {/* Mobile/Tablet compact indicator bar */}
              {activeStageMeta && (
                <div className="mb-3 flex items-center justify-between gap-2 lg:hidden">
                  <span className="font-display text-xs font-bold text-chassis tabular-nums">
                    Stage {activeStageMeta.index} of 6 · {activeStageMeta.shortLabel}
                  </span>
                  <span className="text-xs text-ink-muted">
                    {activeStageMeta.badgeLabel}
                  </span>
                </div>
              )}

              <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {LIFECYCLE_STAGES.map((stageItem) => {
                  const currentIdx = activeStageMeta?.index ?? 1
                  const isCurrent = lifecycle.stage === stageItem.id
                  const isCompleted =
                    stageItem.index < currentIdx ||
                    (stageItem.id === 'service_started' &&
                      lifecycle.approvedVersion !== null)
                  const isLocked = !canEnterStage(lifecycle, stageItem.id)

                  return (
                    <li key={stageItem.id}>
                      <button
                        aria-current={isCurrent ? 'step' : undefined}
                        className={[
                          'flex min-h-12 w-full cursor-pointer items-center gap-2 rounded-2xl border px-3 py-2.5 text-left transition-[background-color,border-color,color,box-shadow] duration-150 ease-[var(--ease-roadix)] disabled:cursor-not-allowed disabled:opacity-60',
                          isCurrent
                            ? 'border-crimson/50 bg-surface text-chassis shadow-[var(--shadow-card)]'
                            : isCompleted
                              ? 'border-cat-fuel-border bg-cat-fuel-soft/75 text-cat-fuel-ink hover:bg-cat-fuel-soft'
                              : 'border-border-subtle bg-surface/80 text-ink-muted hover:border-border-strong hover:text-chassis',
                        ].join(' ')}
                        data-stage-nav={stageItem.id}
                        disabled={isTransitioning}
                        onClick={() => moveStage(stageItem.id)}
                        type="button"
                      >
                        <span
                          aria-hidden="true"
                          className={[
                            'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums',
                            isCurrent
                              ? 'bg-crimson text-white'
                              : isCompleted
                                ? 'bg-[#34D399] text-chassis'
                                : 'bg-surface-subtle text-ink-muted',
                          ].join(' ')}
                        >
                          {isCompleted && !isCurrent ? (
                            <CheckIcon className="h-3.5 w-3.5" />
                          ) : (
                            stageItem.index
                          )}
                        </span>
                        <span className="min-w-0 truncate font-display text-xs font-bold">
                          {stageItem.shortLabel}
                        </span>
                        {isLocked && (
                          <span className="sr-only">
                            {' '}
                            (locked until active quotation is approved)
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ol>
            </nav>

            {stageError && (
              <div
                className="flex items-start gap-3 rounded-2xl border border-crimson-border bg-crimson-soft p-4 text-sm text-crimson-deep"
                data-lifecycle-error="true"
                role="alert"
              >
                <AlertTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-crimson" />
                <div>
                  <p className="font-display font-bold text-chassis">
                    Action requires attention
                  </p>
                  <p className="mt-1 leading-6">{stageError}</p>
                </div>
              </div>
            )}

            {/* STAGE 1: REQUEST SUBMITTED */}
            {lifecycle.stage === 'submitted' && (
              <div className="roadix-step-enter grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 lg:col-span-8">
                  <SectionHeader
                    as="h3"
                    className="border-b border-border-subtle pb-5"
                    description="Your local motorist intake information is preserved below and carried through every stage of this synthetic demonstration."
                    headingRef={stageHeadingRef}
                    tabIndex={-1}
                    title="Stage 1: Request submitted (local draft)"
                    trailing={
                      <StatusBadge tone="prototype">
                        {lifecycle.intake.source === 'motorist_form'
                          ? 'From your intake form'
                          : 'Synthetic sample'}
                      </StatusBadge>
                    }
                  />

                  <dl className="mt-2 divide-y divide-border-subtle border-b border-border-subtle">
                    <div className="py-3.5 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4">
                      <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                        Synthetic Ref
                      </dt>
                      <dd className="mt-1 font-display text-sm font-bold text-chassis tabular-nums sm:col-span-2 sm:mt-0">
                        {lifecycle.intake.referenceId}
                      </dd>
                    </div>
                    <div className="py-3.5 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4">
                      <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                        Vehicle class
                      </dt>
                      <dd className="mt-1 flex items-center gap-2 text-sm font-semibold text-chassis sm:col-span-2 sm:mt-0">
                        <VehicleTypeIcon
                          className="h-4 w-4 text-chassis-soft"
                          vehicleType={lifecycle.intake.vehicleType}
                        />
                        <span>
                          {getVehicleTypeLabel(lifecycle.intake.vehicleType)}
                        </span>
                      </dd>
                    </div>
                    <div className="py-3.5 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4">
                      <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                        Service category
                      </dt>
                      <dd className="mt-1 sm:col-span-2 sm:mt-0">
                        <CategoryBadge
                          category={lifecycle.intake.breakdownCategory}
                          label={getBreakdownCategoryLabel(
                            lifecycle.intake.breakdownCategory,
                          )}
                        />
                      </dd>
                    </div>
                    <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
                      <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                        Manual location
                      </dt>
                      <dd className="mt-1 text-sm leading-6 text-chassis sm:col-span-2 sm:mt-0">
                        {lifecycle.intake.locationDescription}
                      </dd>
                    </div>
                    {lifecycle.intake.contactNote && (
                      <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
                        <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                          Contact note
                        </dt>
                        <dd className="mt-1 text-sm text-ink-muted sm:col-span-2 sm:mt-0">
                          {lifecycle.intake.contactNote}
                        </dd>
                      </div>
                    )}
                    {lifecycle.intake.issueNotes && (
                      <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
                        <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                          Situation notes
                        </dt>
                        <dd className="mt-1 text-sm text-ink-muted sm:col-span-2 sm:mt-0">
                          {lifecycle.intake.issueNotes}
                        </dd>
                      </div>
                    )}
                  </dl>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                      onClick={() => moveStage('searching')}
                      trailingIcon={<ArrowRightIcon className="h-4 w-4" />}
                      variant="emergency"
                    >
                      Continue to simulated search
                    </Button>
                    <Button
                      onClick={onEditIntakeDraft}
                      size="md"
                      variant="secondary"
                    >
                      Edit intake draft
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] lg:col-span-4">
                  <div>
                    <h4 className="font-display text-base font-bold text-chassis">
                      What happens next
                    </h4>
                    <p className="mt-2 text-sm leading-6 text-ink-muted">
                      In the next stages you can inspect simulated responder
                      matching, an illustrative provider profile, a synthetic
                      itemized quote, and the revision/approval gate.
                    </p>
                  </div>
                  <div className="mt-6 overflow-hidden rounded-2xl border border-border-subtle bg-porcelain">
                    <img
                      alt="Precision diagnostic gauge, slate caliper, wrench, and emerald verification seal"
                      className="block aspect-[4/3] w-full object-cover"
                      height="840"
                      src={quotePrecisionArtwork}
                      width="1120"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 2: ASSISTANCE SEARCH — SIMULATED */}
            {lifecycle.stage === 'searching' && (
              <div className="roadix-step-enter overflow-hidden rounded-3xl border border-slate-800 bg-chassis p-6 text-porcelain shadow-[var(--shadow-card-hover)] sm:p-8">
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <StatusBadge tone="dark">
                      Simulated search — no live dispatch
                    </StatusBadge>
                    <h3
                      className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em] text-porcelain sm:text-3xl"
                      ref={stageHeadingRef}
                      tabIndex={-1}
                    >
                      Stage 2: Assistance search — simulated
                    </h3>
                    <p className="mt-3 max-w-[56ch] text-sm leading-6 text-slate-300 sm:text-base">
                      In a live ROADIX deployment, dispatch checks verified,
                      on-duty, qualified mechanics suited for{' '}
                      <strong className="text-porcelain">
                        {getBreakdownCategoryLabel(
                          lifecycle.intake.breakdownCategory,
                        )}
                      </strong>{' '}
                      and{' '}
                      <strong className="text-porcelain">
                        {getVehicleTypeLabel(lifecycle.intake.vehicleType)}
                      </strong>
                      . No live GPS query or mechanic availability check is
                      running here.
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {[
                        'Eligibility rule: verified provider status',
                        'Eligibility rule: matching fault specialization',
                        'Eligibility rule: vehicle class compatibility',
                        'Transaction-safe single-mechanic assignment',
                      ].map((rule) => (
                        <div
                          key={rule}
                          className="flex items-center gap-2.5 rounded-2xl border border-slate-700/90 bg-chassis-soft px-4 py-3 text-xs font-medium text-slate-200"
                        >
                          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#34D399] text-chassis">
                            <CheckIcon className="h-3 w-3" />
                          </span>
                          <span>{rule}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                      <Button
                        loading={isTransitioning}
                        onClick={() => moveStage('assigned', true)}
                        trailingIcon={<ArrowRightIcon className="h-4 w-4" />}
                        variant="emergency"
                      >
                        {isTransitioning
                          ? 'Simulating assignment…'
                          : 'Simulate mechanic assignment'}
                      </Button>
                      <Button
                        disabled={isTransitioning}
                        leadingIcon={<ArrowLeftIcon className="h-4 w-4" />}
                        onClick={() => moveStage('submitted')}
                        size="md"
                        variant="secondary-dark"
                      >
                        Back to submitted
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center lg:col-span-5">
                    <div className="relative flex h-60 w-60 items-center justify-center sm:h-64 sm:w-64">
                      <svg
                        aria-hidden="true"
                        className="h-full w-full"
                        fill="none"
                        viewBox="0 0 240 240"
                      >
                        <circle
                          cx="120"
                          cy="120"
                          r="110"
                          stroke="#334155"
                          strokeDasharray="4 6"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx="120"
                          cy="120"
                          r="78"
                          stroke="#475569"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx="120"
                          cy="120"
                          r="46"
                          fill="rgba(220, 38, 38, 0.14)"
                          stroke="#DC2626"
                          strokeWidth="1.75"
                        />
                        <circle cx="120" cy="120" r="14" fill="#DC2626" />
                        <circle cx="176" cy="82" r="5" fill="#34D399" />
                        <circle cx="72" cy="166" r="4.5" fill="#60A5FA" />
                        <circle cx="166" cy="164" r="4.5" fill="#FBBF24" />
                      </svg>
                    </div>
                    <p className="mt-2 text-center text-xs font-medium text-slate-300">
                      Illustrative search visualization · Manual location:{' '}
                      {lifecycle.intake.locationDescription.slice(0, 48)}
                      {lifecycle.intake.locationDescription.length > 48
                        ? '…'
                        : ''}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 3: MECHANIC ASSIGNED — ILLUSTRATIVE PROVIDER PROFILE */}
            {lifecycle.stage === 'assigned' && (
              <div className="roadix-step-enter grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge tone="info">
                      Illustrative provider profile
                    </StatusBadge>
                    <span className="font-display text-xs font-bold text-ink-subtle tabular-nums">
                      {lifecycle.provider.id}
                    </span>
                  </div>

                  <h3
                    className="mt-4 font-display text-2xl font-extrabold tracking-[-0.025em] text-chassis"
                    ref={stageHeadingRef}
                    tabIndex={-1}
                  >
                    Stage 3: {lifecycle.provider.technicianName}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-ink-muted">
                    {lifecycle.provider.workshopName}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-ink-muted">
                    {lifecycle.provider.specialtySummary}. Assigned as an
                    illustrative sample for{' '}
                    <strong className="text-chassis">
                      {getVehicleTypeLabel(lifecycle.intake.vehicleType)}
                    </strong>{' '}
                    ({getBreakdownCategoryLabel(lifecycle.intake.breakdownCategory)}).
                  </p>

                  <div className="mt-6 border-t border-border-subtle pt-5">
                    <h4 className="font-display text-sm font-bold text-chassis">
                      Illustrative roadside equipment carried
                    </h4>
                    <ul className="mt-3 space-y-2">
                      {lifecycle.provider.equipmentCarried.map((tool) => (
                        <li
                          key={tool}
                          className="flex items-center gap-2.5 text-sm text-ink-muted"
                        >
                          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cat-tire-soft text-cat-tire">
                            <CheckIcon className="h-3 w-3" />
                          </span>
                          <span>{tool}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 flex flex-col gap-3 border-t border-border-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                      onClick={() => moveStage('quote_received')}
                      trailingIcon={<ArrowRightIcon className="h-4 w-4" />}
                      variant="emergency"
                    >
                      View itemized quotation (v1)
                    </Button>
                    <Button
                      leadingIcon={<ArrowLeftIcon className="h-4 w-4" />}
                      onClick={() => moveStage('searching')}
                      size="md"
                      variant="secondary"
                    >
                      Back to search
                    </Button>
                  </div>
                </div>

                <div className="space-y-5 lg:col-span-5">
                  <div className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)]">
                    <h4 className="font-display text-base font-bold text-chassis">
                      Illustrative verification summary
                    </h4>
                    <p className="mt-1 text-xs leading-5 text-ink-muted">
                      Sample provider vetting indicators shown for design review
                      only—no real provider account or NID verification is
                      active.
                    </p>
                    <ul className="mt-4 space-y-3 border-t border-border-subtle pt-4">
                      {lifecycle.provider.credentials.map((cred) => (
                        <li
                          key={cred}
                          className="flex items-start gap-2.5 text-sm text-chassis"
                        >
                          <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-cat-fuel" />
                          <span>{cred}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-3xl border border-border-subtle bg-surface p-5">
                    <p className="flex items-center gap-2 font-display text-sm font-bold text-chassis">
                      <LocationPinIcon className="h-4 w-4 text-crimson" />
                      <span>No live tracking or ETA claimed</span>
                    </p>
                    <p className="mt-1.5 text-xs leading-5 text-ink-muted">
                      Location zone: {lifecycle.provider.zoneLabel}. Live map
                      telemetry, driver calls, and arrival countdowns remain
                      disabled until backend and map decisions are approved.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 4: ITEMIZED QUOTATION RECEIVED */}
            {lifecycle.stage === 'quote_received' && activeQuotation && (
              <div className="roadix-step-enter grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <div className="mb-4">
                    <h3
                      className="font-display text-2xl font-extrabold tracking-[-0.025em] text-chassis"
                      ref={stageHeadingRef}
                      tabIndex={-1}
                    >
                      Stage 4: Itemized quotation received
                    </h3>
                    <p className="mt-1 text-sm text-ink-muted">
                      Inspect every synthetic charge line before deciding
                      whether to approve or request a revision.
                    </p>
                  </div>

                  <QuotationLedger
                    previousQuotation={previousQuotation}
                    quotation={activeQuotation}
                    supersededHistory={supersededHistory}
                  />

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                      onClick={() => moveStage('quote_review')}
                      trailingIcon={<ArrowRightIcon className="h-4 w-4" />}
                      variant="emergency"
                    >
                      Proceed to approval or revision
                    </Button>
                    <Button
                      leadingIcon={<ArrowLeftIcon className="h-4 w-4" />}
                      onClick={() => moveStage('assigned')}
                      size="md"
                      variant="secondary"
                    >
                      Back to provider profile
                    </Button>
                  </div>
                </div>

                <div className="space-y-5 lg:col-span-4">
                  <div className="overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-[var(--shadow-card)]">
                    <img
                      alt="Precision diagnostic gauge, slate caliper, wrench, and emerald verification seal"
                      className="block aspect-[4/3] w-full object-cover"
                      height="840"
                      src={quotePrecisionArtwork}
                      width="1120"
                    />
                  </div>
                  <div className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)]">
                    <h4 className="font-display text-base font-bold text-chassis">
                      Why repair is locked right now
                    </h4>
                    <p className="mt-2 text-sm leading-6 text-ink-muted">
                      ROADIX enforces an explicit quotation gate: the mechanic
                      cannot transition into active repair until you approve the
                      currently active quote version.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 5: QUOTATION APPROVAL OR REVISION REQUEST */}
            {lifecycle.stage === 'quote_review' && activeQuotation && (
              <div className="roadix-step-enter space-y-5">
                <div>
                  <h3
                    className="font-display text-2xl font-extrabold tracking-[-0.025em] text-chassis"
                    ref={stageHeadingRef}
                    tabIndex={-1}
                  >
                    Stage 5: Quotation approval or revision request
                  </h3>
                  <p className="mt-1 text-sm text-ink-muted">
                    Approve active Quotation v{activeQuotation.version} to
                    unlock simulated service commencement, or request a revision
                    to see version history and updated totals in action.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
                  <div className="xl:col-span-7">
                    <QuotationLedger
                      previousQuotation={previousQuotation}
                      quotation={activeQuotation}
                      supersededHistory={supersededHistory}
                    />
                  </div>

                  <div className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] xl:col-span-5">
                    <div
                      aria-label="Quotation decision mode"
                      className="grid grid-cols-2 gap-2 rounded-2xl bg-porcelain p-1.5"
                      role="tablist"
                    >
                      <button
                        aria-selected={decisionMode === 'approve'}
                        className={[
                          'min-h-11 cursor-pointer rounded-xl px-3 py-2 font-display text-xs font-bold transition-[background-color,color,box-shadow] duration-150 sm:text-sm',
                          decisionMode === 'approve'
                            ? 'bg-surface text-chassis shadow-sm'
                            : 'text-ink-muted hover:text-chassis',
                        ].join(' ')}
                        data-decision-tab="approve"
                        onClick={() => {
                          setDecisionMode('approve')
                          setStageError(null)
                        }}
                        role="tab"
                        type="button"
                      >
                        Approve v{activeQuotation.version}
                      </button>
                      <button
                        aria-selected={decisionMode === 'revise'}
                        className={[
                          'min-h-11 cursor-pointer rounded-xl px-3 py-2 font-display text-xs font-bold transition-[background-color,color,box-shadow] duration-150 sm:text-sm',
                          decisionMode === 'revise'
                            ? 'bg-surface text-chassis shadow-sm'
                            : 'text-ink-muted hover:text-chassis',
                        ].join(' ')}
                        data-decision-tab="revise"
                        onClick={() => {
                          setDecisionMode('revise')
                          setStageError(null)
                        }}
                        role="tab"
                        type="button"
                      >
                        Request revision
                      </button>
                    </div>

                    {decisionMode === 'approve' ? (
                      <div className="mt-6 space-y-5">
                        <div>
                          <h4 className="font-display text-base font-bold text-chassis">
                            Explicit motorist approval gate
                          </h4>
                          <p className="mt-1.5 text-sm leading-6 text-ink-muted">
                            Approving locks synthetic Quotation v
                            {activeQuotation.version} (
                            <span className="font-semibold text-chassis tabular-nums">
                              {formatSyntheticBdt(activeQuotation.total)}
                            </span>
                            ) as the approved version and unlocks Stage 6
                            simulated service commencement.
                          </p>
                        </div>

                        <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-2xl border border-border-subtle bg-porcelain p-4 text-sm leading-6 text-chassis">
                          <input
                            checked={approvalChecked}
                            className="mt-1 h-4 w-4 shrink-0 accent-crimson"
                            data-approve-checkbox="true"
                            onChange={(event) => {
                              setApprovalChecked(event.target.checked)
                              setStageError(null)
                            }}
                            type="checkbox"
                          />
                          <span>
                            I have reviewed itemized Quotation v
                            {activeQuotation.version} (synthetic example) and
                            approve unlocking simulated service commencement.
                          </span>
                        </label>

                        <details className="rounded-2xl border border-dashed border-border-strong bg-porcelain px-4 py-3 text-xs text-ink-muted">
                          <summary className="cursor-pointer font-semibold text-chassis">
                            Prototype testing control (simulate approval error)
                          </summary>
                          <label className="mt-3 flex min-h-10 cursor-pointer items-start gap-2.5 text-xs text-ink-muted">
                            <input
                              checked={simulateApprovalError}
                              className="mt-0.5 h-4 w-4 shrink-0 accent-crimson"
                              onChange={(event) => {
                                setSimulateApprovalError(event.target.checked)
                                setStageError(null)
                              }}
                              type="checkbox"
                            />
                            <span>
                              Simulate a recoverable approval verification error
                              while preserving draft and revision history.
                            </span>
                          </label>
                        </details>

                        <div className="flex flex-col gap-3 pt-1">
                          <Button
                            data-approve-submit="true"
                            loading={isTransitioning}
                            onClick={handleApproveQuote}
                            trailingIcon={<ArrowRightIcon className="h-4 w-4" />}
                            variant="emergency"
                          >
                            {isTransitioning
                              ? 'Confirming approval…'
                              : `Approve v${activeQuotation.version} & start service (simulated)`}
                          </Button>
                          <Button
                            leadingIcon={<ArrowLeftIcon className="h-4 w-4" />}
                            onClick={() => moveStage('quote_received')}
                            size="md"
                            variant="secondary"
                          >
                            Back to quotation overview
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-6 space-y-5">
                        <div>
                          <h4 className="font-display text-base font-bold text-chassis">
                            Request a revised quotation
                          </h4>
                          <p className="mt-1.5 text-sm leading-6 text-ink-muted">
                            Submitting a revision preserves v
                            {activeQuotation.version} as superseded, invalidates
                            any prior approval, and generates a differentiated v
                            {activeQuotation.version + 1} synthetic quotation.
                          </p>
                        </div>

                        <fieldset>
                          <legend className="font-display text-sm font-bold text-chassis">
                            Reason for revision{' '}
                            <span className="ml-1 font-sans text-xs font-semibold text-crimson">
                              Required
                            </span>
                          </legend>
                          <div className="mt-3 space-y-2.5">
                            {REVISION_REASONS.map((reason) => {
                              const checked = revisionReason === reason.id
                              return (
                                <label
                                  key={reason.id}
                                  className={[
                                    'flex min-h-12 cursor-pointer items-start gap-3 rounded-2xl border p-3.5 text-sm transition-[background-color,border-color] duration-150',
                                    checked
                                      ? 'border-cat-tire bg-cat-tire-soft/75 text-chassis'
                                      : 'border-border-subtle bg-porcelain/60 text-chassis hover:border-border-strong',
                                  ].join(' ')}
                                >
                                  <input
                                    checked={checked}
                                    className="mt-1 h-4 w-4 shrink-0 accent-cat-tire"
                                    name="revisionReason"
                                    onChange={() => {
                                      setRevisionReason(reason.id)
                                      setStageError(null)
                                    }}
                                    type="radio"
                                    value={reason.id}
                                  />
                                  <span className="min-w-0">
                                    <span className="block font-semibold">
                                      {reason.label}
                                    </span>
                                    <span className="mt-0.5 block text-xs text-ink-muted">
                                      {reason.hint}
                                    </span>
                                  </span>
                                </label>
                              )
                            })}
                          </div>
                        </fieldset>

                        <FormField
                          hint={
                            revisionReason === 'custom_request'
                              ? 'Required when selecting "Other revision request" (minimum 6 characters).'
                              : 'Optional note recorded with this revision request.'
                          }
                          id="field-revisionNote"
                          label="Revision note"
                          requirement={
                            revisionReason === 'custom_request'
                              ? 'required'
                              : 'optional'
                          }
                        >
                          <TextArea
                            id="field-revisionNote"
                            maxLength={200}
                            onChange={(event) => {
                              setRevisionNote(event.target.value)
                              setStageError(null)
                            }}
                            placeholder="Example: Please keep jump-start labor only; I have spare clamps."
                            rows={2}
                            value={revisionNote}
                          />
                        </FormField>

                        <div className="flex flex-col gap-3 pt-1">
                          <Button
                            data-revision-submit="true"
                            onClick={handleSubmitRevision}
                            trailingIcon={<ArrowRightIcon className="h-4 w-4" />}
                            variant="primary"
                          >
                            Generate revised v{activeQuotation.version + 1}{' '}
                            quotation (simulated)
                          </Button>
                          <Button
                            onClick={() => {
                              setDecisionMode('approve')
                              setStageError(null)
                            }}
                            size="md"
                            variant="secondary"
                          >
                            Cancel revision
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 6: SERVICE COMMENCEMENT — SIMULATED CONFIRMATION */}
            {lifecycle.stage === 'service_started' && activeQuotation && (
              <div className="roadix-step-enter overflow-hidden rounded-3xl border border-slate-800 bg-chassis text-porcelain shadow-[var(--shadow-card-hover)]">
                <div className="border-b border-slate-800 p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34D399] px-3 py-1 text-xs font-extrabold text-chassis">
                      <CheckIcon className="h-3.5 w-3.5" />
                      <span>Simulated confirmation</span>
                    </span>
                    <StatusBadge tone="dark">
                      Approved Quotation v{lifecycle.approvedVersion}
                    </StatusBadge>
                  </div>

                  <h3
                    className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em] text-porcelain sm:text-3xl"
                    ref={stageHeadingRef}
                    tabIndex={-1}
                  >
                    Stage 6: Service commencement — simulated
                  </h3>
                  <p className="mt-2.5 max-w-[62ch] text-sm leading-6 text-slate-300 sm:text-base">
                    Quotation v{lifecycle.approvedVersion} was explicitly
                    approved, unlocking simulated service commencement.{' '}
                    <strong className="text-porcelain">
                      This is a front-end demonstration only
                    </strong>
                    —no mechanic has been dispatched, no live repair is in
                    progress, and no payment has been processed.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 bg-surface p-6 text-chassis sm:p-8 lg:grid-cols-12">
                  <dl className="divide-y divide-border-subtle lg:col-span-7">
                    <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
                      <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                        Approved quote
                      </dt>
                      <dd className="mt-1 font-display text-sm font-bold text-chassis tabular-nums sm:col-span-2 sm:mt-0">
                        Version {lifecycle.approvedVersion} ·{' '}
                        {formatSyntheticBdt(activeQuotation.total)}{' '}
                        <span className="font-sans text-xs font-normal text-ink-muted">
                          (synthetic example)
                        </span>
                      </dd>
                    </div>
                    <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
                      <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                        Revision history
                      </dt>
                      <dd className="mt-1 text-sm text-chassis sm:col-span-2 sm:mt-0">
                        {supersededHistory.length === 0
                          ? 'Approved on initial Version 1'
                          : `${supersededHistory.length} earlier ${supersededHistory.length === 1 ? 'version' : 'versions'} preserved as superseded`}
                      </dd>
                    </div>
                    <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
                      <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                        Request summary
                      </dt>
                      <dd className="mt-1 flex flex-wrap items-center gap-2 text-sm font-semibold text-chassis sm:col-span-2 sm:mt-0">
                        <span>
                          {getVehicleTypeLabel(lifecycle.intake.vehicleType)}
                        </span>
                        <CategoryBadge
                          category={lifecycle.intake.breakdownCategory}
                          label={getBreakdownCategoryLabel(
                            lifecycle.intake.breakdownCategory,
                          )}
                        />
                      </dd>
                    </div>
                    <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
                      <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                        Location note
                      </dt>
                      <dd className="mt-1 text-sm text-ink-muted sm:col-span-2 sm:mt-0">
                        {lifecycle.intake.locationDescription}
                      </dd>
                    </div>
                    <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
                      <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                        Illustrative provider
                      </dt>
                      <dd className="mt-1 text-sm text-ink-muted sm:col-span-2 sm:mt-0">
                        {lifecycle.provider.technicianName} ·{' '}
                        {lifecycle.provider.workshopName}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-porcelain p-5 lg:col-span-5">
                    <div>
                      <h4 className="font-display text-sm font-bold text-chassis">
                        Explore revision re-locking
                      </h4>
                      <p className="mt-1.5 text-xs leading-5 text-ink-muted">
                        You can return to Stage 5 and request another revision
                        at any time to verify that revising a quote invalidates
                        previous approval and re-locks Stage 6.
                      </p>
                    </div>

                    <div className="mt-6 flex flex-col gap-2.5">
                      <Button
                        leadingIcon={<ArrowLeftIcon className="h-4 w-4" />}
                        onClick={() => moveStage('quote_review')}
                        size="md"
                        variant="primary"
                      >
                        Back to quote review
                      </Button>
                      <Button
                        onClick={onEditIntakeDraft}
                        size="md"
                        variant="secondary"
                      >
                        Edit intake draft
                      </Button>
                      <Button
                        onClick={handleResetLifecycle}
                        size="md"
                        variant="ghost"
                      >
                        Reset lifecycle demo
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
