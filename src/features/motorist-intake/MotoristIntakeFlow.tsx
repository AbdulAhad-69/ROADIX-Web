import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  Button,
  CategoryBadge,
  CategoryIconTile,
  CheckIcon,
  ClockIcon,
  FormField,
  SectionHeader,
  SelectionCard,
  StatusBadge,
  TextArea,
  TextInput,
  VehicleTypeIcon,
} from '../../components/ui/index.ts'
import { SERVICE_CATEGORY_STYLES } from '../../design-system/tokens.ts'
import {
  BREAKDOWN_CATEGORIES,
  EMPTY_DRAFT,
  VEHICLE_TYPES,
  getBreakdownCategoryLabel,
  getVehicleTypeLabel,
  type BreakdownCategoryId,
  type MotoristRequestDraft,
  type MotoristRequestValidationErrors,
  type VehicleTypeId,
} from './types.ts'
import {
  LOCATION_MAX_LENGTH,
  NOTES_MAX_LENGTH,
  hasValidationErrors,
  validateMotoristDraft,
} from './validation.ts'

export type IntakeFlowStep = 'form' | 'review' | 'preview_ready'

const PREVIEW_DELAY_MS = 450

function formatLocalTimestamp(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export interface MotoristIntakeFlowProps {
  preselectedCategory?: BreakdownCategoryId | null
  preselectionToken?: number
  onStateChange?: (draft: MotoristRequestDraft, step: IntakeFlowStep) => void
  onLaunchLifecycle?: (draft: MotoristRequestDraft) => void
}

export function MotoristIntakeFlow({
  preselectedCategory = null,
  preselectionToken = 0,
  onStateChange,
  onLaunchLifecycle,
}: MotoristIntakeFlowProps) {
  const [step, setStep] = useState<IntakeFlowStep>('form')
  const [draft, setDraft] = useState<MotoristRequestDraft>(EMPTY_DRAFT)
  const [errors, setErrors] = useState<MotoristRequestValidationErrors>({})
  const [hasAttemptedReview, setHasAttemptedReview] = useState(false)
  const [isPreparingPreview, setIsPreparingPreview] = useState(false)
  const [previewError, setPreviewError] = useState<string | null>(null)
  const [simulateErrorOnPreview, setSimulateErrorOnPreview] = useState(false)
  const [previewCreatedAt, setPreviewCreatedAt] = useState<string | null>(null)
  const [preselectionAnnouncement, setPreselectionAnnouncement] = useState<
    string | null
  >(null)

  const errorSummaryRef = useRef<HTMLDivElement | null>(null)
  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null)
  const timerRef = useRef<number | null>(null)
  const lastTokenRef = useRef<number>(0)

  useEffect(() => {
    if (
      preselectedCategory &&
      preselectionToken > 0 &&
      preselectionToken !== lastTokenRef.current
    ) {
      lastTokenRef.current = preselectionToken
      setDraft((prev) => {
        const nextDraft = { ...prev, breakdownCategory: preselectedCategory }
        if (hasAttemptedReview) {
          setErrors(validateMotoristDraft(nextDraft))
        } else {
          setErrors((prevErrors) => {
            if (!prevErrors.breakdownCategory) return prevErrors
            const nextErrors = { ...prevErrors }
            delete nextErrors.breakdownCategory
            return nextErrors
          })
        }
        return nextDraft
      })
      setPreviewError(null)
      setStep('form')
      setPreselectionAnnouncement(
        `${getBreakdownCategoryLabel(preselectedCategory)} preselected in your request draft.`,
      )
    }
  }, [preselectedCategory, preselectionToken, hasAttemptedReview])

  useEffect(() => {
    onStateChange?.(draft, step)
  }, [draft, step, onStateChange])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (step !== 'form') {
      stepHeadingRef.current?.focus()
    }
  }, [step])

  function updateDraftField<K extends keyof MotoristRequestDraft>(
    field: K,
    value: MotoristRequestDraft[K],
  ) {
    const nextDraft = { ...draft, [field]: value }
    setDraft(nextDraft)

    if (hasAttemptedReview) {
      setErrors(validateMotoristDraft(nextDraft))
    } else if (errors[field]) {
      const nextErrors = { ...errors }
      delete nextErrors[field]
      setErrors(nextErrors)
    }
  }

  function handleReviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasAttemptedReview(true)

    const validationErrors = validateMotoristDraft(draft)
    setErrors(validationErrors)

    if (hasValidationErrors(validationErrors)) {
      window.requestAnimationFrame(() => {
        errorSummaryRef.current?.focus()
      })
      return
    }

    setPreviewError(null)
    setStep('review')
  }

  function handleGenerateLocalPreview() {
    if (isPreparingPreview) {
      return
    }

    setPreviewError(null)
    setIsPreparingPreview(true)

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      setIsPreparingPreview(false)

      if (simulateErrorOnPreview) {
        setPreviewError(
          'Simulated prototype error: live request handling is not connected. Your draft details are still preserved below—turn off the prototype error toggle to view the local draft summary, or edit your details.',
        )
        return
      }

      setPreviewCreatedAt(formatLocalTimestamp(new Date()))
      setStep('preview_ready')
    }, PREVIEW_DELAY_MS)
  }

  function handleEditDetails() {
    if (isPreparingPreview) {
      return
    }
    setPreviewError(null)
    setStep('form')
  }

  function handleResetDraft() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setDraft(EMPTY_DRAFT)
    setErrors({})
    setHasAttemptedReview(false)
    setIsPreparingPreview(false)
    setPreviewError(null)
    setSimulateErrorOnPreview(false)
    setPreviewCreatedAt(null)
    setPreselectionAnnouncement(null)
    setStep('form')
  }

  const errorEntries = Object.entries(errors) as Array<
    [keyof MotoristRequestValidationErrors, string]
  >

  const activeStepNumber = step === 'form' ? 1 : step === 'review' ? 2 : 3

  return (
    <div className="space-y-6" id="request-intake">
      <nav aria-label="Request intake progress">
        <ol className="grid grid-cols-3 gap-2.5">
          {[
            { num: 1, label: 'Details', shortLabel: 'Details' },
            { num: 2, label: 'Review', shortLabel: 'Review' },
            { num: 3, label: 'Local preview', shortLabel: 'Preview' },
          ].map((item) => {
            const isCurrent = activeStepNumber === item.num
            const isComplete = activeStepNumber > item.num

            return (
              <li
                key={item.num}
                aria-current={isCurrent ? 'step' : undefined}
                className={[
                  'flex items-center gap-2 rounded-2xl border px-3 py-2.5 transition-[background-color,border-color,color] duration-150 ease-[var(--ease-roadix)] sm:gap-2.5 sm:px-4',
                  isCurrent
                    ? 'border-crimson/40 bg-surface text-chassis shadow-[var(--shadow-card)]'
                    : isComplete
                      ? 'border-cat-fuel-border bg-cat-fuel-soft/70 text-cat-fuel-ink'
                      : 'border-border-subtle bg-surface/70 text-ink-subtle',
                ].join(' ')}
              >
                <span
                  aria-hidden="true"
                  className={[
                    'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums',
                    isCurrent
                      ? 'bg-crimson text-white'
                      : isComplete
                        ? 'bg-cat-fuel text-white'
                        : 'bg-surface-subtle text-ink-muted',
                  ].join(' ')}
                >
                  {isComplete ? <CheckIcon className="h-3.5 w-3.5" /> : item.num}
                </span>
                <span className="truncate font-display text-xs font-bold sm:text-sm">
                  <span className="sm:hidden">{item.shortLabel}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </span>
                <span className="sr-only">
                  {isCurrent
                    ? ' (current step)'
                    : isComplete
                      ? ' (completed)'
                      : ' (upcoming)'}
                </span>
              </li>
            )
          })}
        </ol>
      </nav>

      {step === 'form' && (
        <section
          aria-labelledby="intake-heading"
          className="roadix-step-enter rounded-3xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] sm:p-8"
        >
          <SectionHeader
            as="h2"
            className="border-b border-border-subtle pb-6"
            description="No sign-in required. Choose your vehicle and breakdown category, then describe where you are stopped. Browser geolocation and map pin confirmation are not connected in this prototype."
            id="intake-heading"
            title="Roadside assistance request draft"
            trailing={<StatusBadge tone="ready">Guest SOS ready</StatusBadge>}
          />

          <div aria-live="polite" className="sr-only">
            {preselectionAnnouncement ?? ''}
          </div>

          {preselectionAnnouncement && draft.breakdownCategory && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border-subtle bg-porcelain px-4 py-3 text-sm text-chassis">
              <div className="flex flex-wrap items-center gap-2.5">
                <CategoryBadge
                  category={draft.breakdownCategory}
                  label={getBreakdownCategoryLabel(draft.breakdownCategory)}
                />
                <span className="text-xs font-medium text-ink-muted sm:text-sm">
                  Preselected from service discovery — choose your vehicle and
                  location to continue.
                </span>
              </div>
            </div>
          )}

          {errorEntries.length > 0 && (
            <div
              className="mt-6 flex items-start gap-3 rounded-2xl border border-crimson-border bg-crimson-soft p-4 text-crimson-deep"
              ref={errorSummaryRef}
              role="alert"
              tabIndex={-1}
            >
              <AlertTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-crimson" />
              <div>
                <p className="font-display text-sm font-bold text-chassis">
                  Please fix {errorEntries.length}{' '}
                  {errorEntries.length === 1 ? 'item' : 'items'} before
                  reviewing your draft
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-crimson-deep">
                  {errorEntries.map(([field, message]) => (
                    <li key={field}>
                      <a
                        className="underline decoration-crimson/60 hover:text-crimson"
                        href={`#field-${field}`}
                      >
                        {message}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <form
            className="mt-7 space-y-9"
            noValidate
            onSubmit={handleReviewSubmit}
          >
            <fieldset
              aria-describedby={
                errors.vehicleType ? 'error-vehicleType' : 'hint-vehicleType'
              }
              aria-invalid={Boolean(errors.vehicleType)}
              id="field-vehicleType"
            >
              <legend className="font-display text-base font-bold tracking-[-0.015em] text-chassis">
                Vehicle type
                <span className="ml-2 font-sans text-xs font-semibold text-crimson">
                  Required
                </span>
              </legend>
              <p
                className="mt-1 text-sm text-ink-muted"
                id="hint-vehicleType"
              >
                Select one of the source-supported vehicle classes.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {VEHICLE_TYPES.map((vehicle) => {
                  const selected = draft.vehicleType === vehicle.id
                  return (
                    <SelectionCard
                      key={vehicle.id}
                      checked={selected}
                      description={vehicle.hint}
                      icon={
                        <span
                          className={[
                            'inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-[background-color,border-color,color] duration-150',
                            selected
                              ? 'border-chassis bg-chassis text-white'
                              : 'border-border-subtle bg-porcelain text-chassis-soft',
                          ].join(' ')}
                        >
                          <VehicleTypeIcon
                            className="h-5 w-5"
                            vehicleType={vehicle.id}
                          />
                        </span>
                      }
                      layout="stacked"
                      name="vehicleType"
                      onChange={() =>
                        updateDraftField(
                          'vehicleType',
                          vehicle.id as VehicleTypeId,
                        )
                      }
                      selectedCardClasses="border-chassis bg-surface-subtle/80 ring-1 ring-chassis"
                      selectedPillClasses="bg-chassis text-white"
                      title={vehicle.label}
                      value={vehicle.id}
                    />
                  )
                })}
              </div>

              {errors.vehicleType && (
                <p
                  className="mt-2 text-sm font-medium text-crimson-hover"
                  id="error-vehicleType"
                >
                  {errors.vehicleType}
                </p>
              )}
            </fieldset>

            <fieldset
              aria-describedby={
                errors.breakdownCategory
                  ? 'error-breakdownCategory'
                  : 'hint-breakdownCategory'
              }
              aria-invalid={Boolean(errors.breakdownCategory)}
              id="field-breakdownCategory"
            >
              <legend className="font-display text-base font-bold tracking-[-0.015em] text-chassis">
                Breakdown or service category
                <span className="ml-2 font-sans text-xs font-semibold text-crimson">
                  Required
                </span>
              </legend>
              <p
                className="mt-1 text-sm text-ink-muted"
                id="hint-breakdownCategory"
              >
                Each service category uses a distinct color and icon for faster
                recognition under roadside stress.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {BREAKDOWN_CATEGORIES.map((category) => {
                  const selected = draft.breakdownCategory === category.id
                  const style = SERVICE_CATEGORY_STYLES[category.id]
                  return (
                    <SelectionCard
                      key={category.id}
                      checked={selected}
                      description={category.hint}
                      icon={<CategoryIconTile category={category.id} />}
                      name="breakdownCategory"
                      onChange={() =>
                        updateDraftField(
                          'breakdownCategory',
                          category.id as BreakdownCategoryId,
                        )
                      }
                      selectedCardClasses={style.selectedCardClasses}
                      selectedPillClasses={style.selectedPillClasses}
                      title={category.label}
                      value={category.id}
                    />
                  )
                })}
              </div>

              {errors.breakdownCategory && (
                <p
                  className="mt-2 text-sm font-medium text-crimson-hover"
                  id="error-breakdownCategory"
                >
                  {errors.breakdownCategory}
                </p>
              )}
            </fieldset>

            <FormField
              counter={{
                current: draft.locationDescription.trim().length,
                max: LOCATION_MAX_LENGTH,
              }}
              error={errors.locationDescription}
              footerNote="Manual text only — location stays in browser memory and is not sent."
              hint="Describe the road, intersection, or nearest landmark. Live GPS, map pins, and coverage-area checks are not connected."
              id="field-locationDescription"
              label="Manual incident location"
              requirement="required"
            >
              <TextArea
                aria-describedby={
                  errors.locationDescription
                    ? 'hint-field-locationDescription error-field-locationDescription'
                    : 'hint-field-locationDescription'
                }
                aria-invalid={Boolean(errors.locationDescription)}
                hasError={Boolean(errors.locationDescription)}
                id="field-locationDescription"
                maxLength={LOCATION_MAX_LENGTH + 40}
                name="locationDescription"
                onChange={(event) =>
                  updateDraftField('locationDescription', event.target.value)
                }
                placeholder="Example: Opposite Mirpur 10 roundabout, heading toward Agargaon"
                rows={3}
                value={draft.locationDescription}
              />
            </FormField>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <FormField
                error={errors.contactNote}
                hint="Required guest contact format and verification await open decision Q3."
                id="field-contactNote"
                label="Contact detail"
                requirement="prototype-optional"
              >
                <TextInput
                  aria-describedby={
                    errors.contactNote
                      ? 'hint-field-contactNote error-field-contactNote'
                      : 'hint-field-contactNote'
                  }
                  aria-invalid={Boolean(errors.contactNote)}
                  autoComplete="off"
                  hasError={Boolean(errors.contactNote)}
                  id="field-contactNote"
                  name="contactNote"
                  onChange={(event) =>
                    updateDraftField('contactNote', event.target.value)
                  }
                  placeholder="Sample phone or callback note"
                  type="text"
                  value={draft.contactNote}
                />
              </FormField>

              <FormField
                counter={{
                  current: draft.issueNotes.trim().length,
                  max: NOTES_MAX_LENGTH,
                }}
                error={errors.issueNotes}
                footerNote="Photo uploads are deferred in this milestone."
                hint="Brief symptoms or roadside visibility notes."
                id="field-issueNotes"
                label="Additional situation notes"
                requirement="optional"
              >
                <TextArea
                  aria-describedby={
                    errors.issueNotes
                      ? 'hint-field-issueNotes error-field-issueNotes'
                      : 'hint-field-issueNotes'
                  }
                  aria-invalid={Boolean(errors.issueNotes)}
                  hasError={Boolean(errors.issueNotes)}
                  id="field-issueNotes"
                  name="issueNotes"
                  onChange={(event) =>
                    updateDraftField('issueNotes', event.target.value)
                  }
                  placeholder="Example: Hazard lights on, stopped on left shoulder"
                  rows={3}
                  value={draft.issueNotes}
                />
              </FormField>
            </div>

            <div className="flex flex-col gap-3 border-t border-border-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
              <Button
                trailingIcon={<ArrowRightIcon className="h-4 w-4" />}
                type="submit"
                variant="emergency"
              >
                Review request draft
              </Button>
              <Button
                onClick={handleResetDraft}
                size="md"
                variant="secondary"
              >
                Clear form
              </Button>
            </div>
          </form>
        </section>
      )}

      {step === 'review' && draft.vehicleType && draft.breakdownCategory && (
        <section
          aria-labelledby="review-heading"
          className="roadix-step-enter rounded-3xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] sm:p-8"
        >
          <SectionHeader
            as="h2"
            className="border-b border-border-subtle pb-6"
            description="Confirm the details below. Continuing generates a local prototype summary only—no request is sent and no mechanic is dispatched."
            headingRef={stepHeadingRef}
            id="review-heading"
            tabIndex={-1}
            title="Review your request draft"
            trailing={<StatusBadge tone="info">Step 2 of 3</StatusBadge>}
          />

          {previewError && (
            <div
              className="mt-6 flex items-start gap-3 rounded-2xl border border-crimson-border bg-crimson-soft p-4 text-sm leading-6 text-crimson-deep"
              role="alert"
            >
              <AlertTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-crimson" />
              <div>
                <p className="font-display font-bold text-chassis">
                  Prototype preview error state
                </p>
                <p className="mt-1">{previewError}</p>
              </div>
            </div>
          )}

          <dl className="mt-2 divide-y divide-border-subtle border-b border-border-subtle">
            <div className="py-4 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4">
              <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                Vehicle type
              </dt>
              <dd className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-chassis sm:col-span-2 sm:mt-0">
                <VehicleTypeIcon
                  className="h-4 w-4 text-chassis-soft"
                  vehicleType={draft.vehicleType}
                />
                <span>{getVehicleTypeLabel(draft.vehicleType)}</span>
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4">
              <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                Breakdown category
              </dt>
              <dd className="mt-1.5 sm:col-span-2 sm:mt-0">
                <CategoryBadge
                  category={draft.breakdownCategory}
                  label={getBreakdownCategoryLabel(draft.breakdownCategory)}
                />
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4">
              <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                Manual location
              </dt>
              <dd className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-chassis sm:col-span-2 sm:mt-0">
                {draft.locationDescription.trim()}
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4">
              <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                Contact detail
              </dt>
              <dd className="mt-1.5 text-sm text-ink-muted sm:col-span-2 sm:mt-0">
                {draft.contactNote.trim() ||
                  'Not provided (optional in prototype)'}
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4">
              <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                Additional notes
              </dt>
              <dd className="mt-1.5 whitespace-pre-wrap text-sm text-ink-muted sm:col-span-2 sm:mt-0">
                {draft.issueNotes.trim() || 'None provided'}
              </dd>
            </div>
          </dl>

          <details className="mt-6 rounded-2xl border border-dashed border-border-strong bg-porcelain px-4 py-3 text-sm text-ink-muted">
            <summary className="cursor-pointer font-medium text-chassis">
              Prototype testing controls (simulate error state)
            </summary>
            <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-3 text-sm text-ink-muted">
              <input
                checked={simulateErrorOnPreview}
                className="mt-1 h-4 w-4 shrink-0 accent-crimson"
                onChange={(event) => {
                  setSimulateErrorOnPreview(event.target.checked)
                  setPreviewError(null)
                }}
                type="checkbox"
              />
              <span>
                Simulate a recoverable service-unavailable error when creating
                the local preview.
              </span>
            </label>
          </details>

          <div
            aria-live="polite"
            className="mt-5 min-h-6 text-sm font-medium text-ink-muted"
          >
            {isPreparingPreview &&
              'Preparing local prototype preview… No live request is being sent.'}
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-border-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
            <Button
              loading={isPreparingPreview}
              onClick={handleGenerateLocalPreview}
              trailingIcon={<ArrowRightIcon className="h-4 w-4" />}
              variant="emergency"
            >
              {isPreparingPreview
                ? 'Preparing local preview…'
                : 'Create local draft preview (not sent)'}
            </Button>
            <Button
              disabled={isPreparingPreview}
              leadingIcon={<ArrowLeftIcon className="h-4 w-4" />}
              onClick={handleEditDetails}
              size="md"
              variant="secondary"
            >
              Edit details
            </Button>
          </div>
        </section>
      )}

      {step === 'preview_ready' &&
        draft.vehicleType &&
        draft.breakdownCategory && (
          <section
            aria-labelledby="preview-ready-heading"
            className="roadix-step-enter rounded-3xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] sm:p-8"
          >
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="neutral">Prototype draft only</StatusBadge>
              <StatusBadge tone="prototype">Not sent to dispatch</StatusBadge>
              {previewCreatedAt && (
                <StatusBadge
                  icon={<ClockIcon className="h-3.5 w-3.5" />}
                  tone="info"
                >
                  <span className="tabular-nums">
                    Prepared locally · {previewCreatedAt}
                  </span>
                </StatusBadge>
              )}
            </div>

            <SectionHeader
              as="h2"
              className="mt-5 border-b border-border-subtle pb-6"
              description="This summary exists only in your current browser tab. No roadside request was transmitted, and no mechanic has been notified or assigned."
              headingRef={stepHeadingRef}
              id="preview-ready-heading"
              tabIndex={-1}
              title="Local request draft ready"
            />

            <dl className="mt-6 divide-y divide-border-subtle border-b border-border-subtle">
              <div className="py-4 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4">
                <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                  Status
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-chassis sm:col-span-2 sm:mt-0">
                  Local draft preview — not submitted
                </dd>
              </div>
              <div className="py-4 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4">
                <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                  Vehicle type
                </dt>
                <dd className="mt-1.5 flex items-center gap-2 text-sm font-medium text-chassis sm:col-span-2 sm:mt-0">
                  <VehicleTypeIcon
                    className="h-4 w-4 text-chassis-soft"
                    vehicleType={draft.vehicleType}
                  />
                  <span>{getVehicleTypeLabel(draft.vehicleType)}</span>
                </dd>
              </div>
              <div className="py-4 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4">
                <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                  Breakdown category
                </dt>
                <dd className="mt-1.5 sm:col-span-2 sm:mt-0">
                  <CategoryBadge
                    category={draft.breakdownCategory}
                    label={getBreakdownCategoryLabel(draft.breakdownCategory)}
                  />
                </dd>
              </div>
              <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4">
                <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                  Manual location
                </dt>
                <dd className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-chassis sm:col-span-2 sm:mt-0">
                  {draft.locationDescription.trim()}
                </dd>
              </div>
              {draft.contactNote.trim() && (
                <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                    Contact detail
                  </dt>
                  <dd className="mt-1.5 text-sm text-chassis sm:col-span-2 sm:mt-0">
                    {draft.contactNote.trim()}
                  </dd>
                </div>
              )}
              {draft.issueNotes.trim() && (
                <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                    Additional notes
                  </dt>
                  <dd className="mt-1.5 whitespace-pre-wrap text-sm text-chassis sm:col-span-2 sm:mt-0">
                    {draft.issueNotes.trim()}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              {onLaunchLifecycle && (
                <Button
                  data-launch-lifecycle="true"
                  onClick={() => onLaunchLifecycle(draft)}
                  trailingIcon={<ArrowRightIcon className="h-4 w-4" />}
                  variant="emergency"
                >
                  Open 6-stage lifecycle demo
                </Button>
              )}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  leadingIcon={<ArrowLeftIcon className="h-4 w-4" />}
                  onClick={handleEditDetails}
                  size="md"
                  variant="secondary"
                >
                  Edit this draft
                </Button>
                <Button
                  onClick={handleResetDraft}
                  size="md"
                  variant="ghost"
                >
                  Start a new draft
                </Button>
              </div>
            </div>
          </section>
        )}
    </div>
  )
}
