import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { Plus, Trash2 } from 'lucide-react'
import {
  AlertTriangleIcon,
  BadgeCheckIcon,
  Button,
  CheckIcon,
  ClipboardListIcon,
  ConfirmDialog,
  FormField,
  LayoutGridIcon,
  StatusBadge,
  TextArea,
  TextInput,
  WorkspaceSkeletonRows,
  WrenchIcon,
} from '../../components/ui/index.ts'
import { useToast } from '../../components/ui/toastStore.ts'
import {
  listMyAssignedRequests,
  listOpenRequestsForMechanic,
  listServiceCategories,
  mechanicAcceptRequest,
  mechanicDeclineRequest,
  mechanicSubmitQuote,
  mechanicUpdateRequestStatus,
  toggleMechanicOnline,
  updateMyMechanicProfile,
  type QuoteLineItem,
  type RequestStatusValue,
  type ServiceCategoryRow,
  type ServiceRequestRow,
} from '../app-data/roadixApi.ts'
import { useAuth } from '../auth/authContextStore.ts'
import { canMechanicOperateDispatch } from '../auth/validation.ts'
import { AppShell, type WorkspaceNavItem } from './AppShell.tsx'
import {
  formatBdtAmount,
  formatTimestampShort,
  formatVehicleTypeLabel,
} from './workspaceFormatters.ts'
import {
  QuoteVersionCard,
  RequestProgressStepper,
  RequestStatusPill,
  WorkspaceErrorBanner,
} from './workspaceShared.tsx'

const MECHANIC_NAV: readonly WorkspaceNavItem[] = [
  {
    to: '/app/mechanic',
    label: 'Dispatch Console',
    end: true,
    icon: <LayoutGridIcon className="h-4 w-4" />,
  },
  {
    to: '/app/mechanic/verification',
    label: 'Verification & Profile',
    icon: <BadgeCheckIcon className="h-4 w-4" />,
  },
  {
    to: '/app/mechanic/history',
    label: 'Job History',
    icon: <ClipboardListIcon className="h-4 w-4" />,
  },
]

const VEHICLE_SPEC_OPTIONS = [
  { id: 'passenger_car', label: 'Passenger cars' },
  { id: 'motorcycle', label: 'Motorcycles' },
  { id: 'light_commercial_vehicle', label: 'Light commercial vehicles' },
] as const

interface ComposerRow {
  id: string
  label: string
  category: 'labor' | 'parts' | 'fee'
  amount: string
}

function QuoteComposer({
  requestId,
  onSubmitted,
}: {
  requestId: string
  onSubmitted: () => Promise<void>
}) {
  const { pushToast } = useToast()
  const [rows, setRows] = useState<ComposerRow[]>([
    {
      id: 'row-1',
      label: 'On-site diagnostic & repair labor',
      category: 'labor',
      amount: '',
    },
  ])
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function addRow() {
    setRows((prev) => [
      ...prev,
      {
        id: `row-${Date.now()}`,
        label: '',
        category: 'parts',
        amount: '',
      },
    ])
  }

  function removeRow(id: string) {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev))
  }

  function updateRow(
    id: string,
    patch: Partial<Pick<ComposerRow, 'label' | 'category' | 'amount'>>,
  ) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    )
  }

  const computed = rows.reduce(
    (acc, row) => {
      const val = Number(row.amount || 0)
      if (!Number.isNaN(val) && val > 0) {
        if (row.category === 'labor') acc.labor += val
        else if (row.category === 'parts') acc.parts += val
        else acc.fee += val
      }
      return acc
    },
    { labor: 0, parts: 0, fee: 0 },
  )
  const grandTotal = computed.labor + computed.parts + computed.fee

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const validItems: QuoteLineItem[] = []
    for (const row of rows) {
      const amount = Number(row.amount || 0)
      if (!row.label.trim() || Number.isNaN(amount) || amount <= 0) {
        setError('Every line item needs a description and positive BDT amount.')
        return
      }
      validItems.push({ label: row.label.trim(), amount })
    }

    if (grandTotal <= 0) {
      setError('Quotation total must be greater than zero.')
      return
    }

    setSaving(true)
    try {
      await mechanicSubmitQuote({
        requestId,
        lineItems: validItems,
        laborTotal: computed.labor,
        partsTotal: computed.parts,
        serviceFee: computed.fee,
        notes: notes.trim() || null,
      })
      setRows([
        {
          id: 'row-reset',
          label: 'On-site diagnostic & repair labor',
          category: 'labor',
          amount: '',
        },
      ])
      setNotes('')
      pushToast({
        title: 'Quotation sent to motorist',
        description: `Itemized quote (${formatBdtAmount(grandTotal)}) awaiting motorist approval.`,
        variant: 'success',
      })
      await onSubmitted()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to submit quotation.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      className="mt-5 space-y-4 rounded-2xl border border-border-strong bg-porcelain p-4 sm:p-5"
      onSubmit={(e) => void handleSubmit(e)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-display text-sm font-bold text-chassis">
          Itemized Quotation Builder
        </h4>
        <Button
          leadingIcon={<Plus className="h-3.5 w-3.5" />}
          onClick={addRow}
          size="md"
          variant="secondary"
        >
          Add line item
        </Button>
      </div>

      {error && (
        <p className="text-xs font-medium text-crimson-hover" role="alert">
          {error}
        </p>
      )}

      <div className="space-y-2.5">
        {rows.map((row, idx) => (
          <div
            key={row.id}
            className="grid grid-cols-1 gap-2 rounded-xl border border-border-subtle bg-surface p-3 sm:grid-cols-12 sm:items-center"
          >
            <div className="sm:col-span-5">
              <label className="sr-only" htmlFor={`item-label-${row.id}`}>
                Line item {idx + 1} description
              </label>
              <TextInput
                id={`item-label-${row.id}`}
                onChange={(e) => updateRow(row.id, { label: e.target.value })}
                placeholder="Work or part description"
                value={row.label}
              />
            </div>

            <div className="sm:col-span-3">
              <label className="sr-only" htmlFor={`item-cat-${row.id}`}>
                Line item {idx + 1} category
              </label>
              <select
                className="block min-h-12 w-full rounded-xl border border-border-strong bg-surface px-3 text-sm text-chassis"
                id={`item-cat-${row.id}`}
                onChange={(e) =>
                  updateRow(row.id, {
                    category: e.target.value as ComposerRow['category'],
                  })
                }
                value={row.category}
              >
                <option value="labor">Labor</option>
                <option value="parts">Parts</option>
                <option value="fee">Service Fee</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="sr-only" htmlFor={`item-amt-${row.id}`}>
                Line item {idx + 1} BDT amount
              </label>
              <TextInput
                id={`item-amt-${row.id}`}
                inputMode="decimal"
                onChange={(e) => updateRow(row.id, { amount: e.target.value })}
                placeholder="BDT"
                value={row.amount}
              />
            </div>

            <div className="flex justify-end sm:col-span-1">
              <button
                aria-label="Remove line item"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-ink-muted hover:bg-surface-subtle hover:text-crimson disabled:opacity-40"
                disabled={rows.length === 1}
                onClick={() => removeRow(row.id)}
                type="button"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <FormField id={`q-notes-${requestId}`} label="Diagnostic findings note">
        <TextArea
          id={`q-notes-${requestId}`}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Explain inspection results clearly for motorist approval"
          rows={2}
          value={notes}
        />
      </FormField>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
        <div className="text-xs text-ink-muted tabular-nums">
          Total:{' '}
          <span className="font-display text-sm font-extrabold text-chassis">
            {formatBdtAmount(grandTotal)}
          </span>
        </div>

        <Button loading={saving} size="md" type="submit" variant="primary">
          Send quote for motorist approval
        </Button>
      </div>
    </form>
  )
}

function MechanicDispatchConsole({
  categories,
  openRequests,
  assignedRequests,
  loading,
  onReload,
}: {
  categories: ServiceCategoryRow[]
  openRequests: ServiceRequestRow[]
  assignedRequests: ServiceRequestRow[]
  loading: boolean
  onReload: () => Promise<void>
}) {
  const { profile, refreshProfile } = useAuth()
  const { pushToast } = useToast()
  const isVerified = canMechanicOperateDispatch(profile)
  const verificationStatus =
    profile?.mechanicProfile?.verificationStatus ?? 'pending'
  const isOnline = Boolean(profile?.mechanicProfile?.isOnline)

  const [busyId, setBusyId] = useState<string | null>(null)
  const [dutyBusy, setDutyBusy] = useState(false)
  const [requestPendingDecline, setRequestPendingDecline] =
    useState<ServiceRequestRow | null>(null)
  const [declineReason, setDeclineReason] = useState('')

  const categoryMap = new Map(categories.map((c) => [c.id, c.label]))
  const activeJobs = assignedRequests.filter(
    (r) => !['completed', 'cancelled', 'escalated_towing'].includes(r.status),
  )

  async function handleToggleDuty() {
    if (!profile || !isVerified) return
    setDutyBusy(true)
    try {
      await toggleMechanicOnline(profile.id, !isOnline)
      await refreshProfile()
      pushToast({
        title: !isOnline ? 'Unit is now On-Duty' : 'Unit is now Off-Duty',
        variant: 'info',
      })
      await onReload()
    } catch (err) {
      pushToast({
        title: 'Duty update failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      })
    } finally {
      setDutyBusy(false)
    }
  }

  async function handleAccept(requestId: string) {
    setBusyId(requestId)
    try {
      await mechanicAcceptRequest(requestId)
      pushToast({
        title: 'Request accepted',
        description: 'Added to your active jobs console.',
        variant: 'success',
      })
      await onReload()
    } catch (err) {
      pushToast({
        title: 'Could not accept request',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      })
    } finally {
      setBusyId(null)
    }
  }

  async function handleConfirmDecline() {
    if (!requestPendingDecline) return
    const requestId = requestPendingDecline.id
    setBusyId(requestId)
    try {
      await mechanicDeclineRequest(
        requestId,
        declineReason.trim() || 'Declined in dispatch console',
      )
      setRequestPendingDecline(null)
      setDeclineReason('')
      pushToast({ title: 'Request declined', variant: 'info' })
      await onReload()
    } catch (err) {
      pushToast({
        title: 'Decline failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      })
    } finally {
      setBusyId(null)
    }
  }

  async function handleAdvance(
    requestId: string,
    nextStatus: RequestStatusValue,
  ) {
    setBusyId(requestId)
    try {
      await mechanicUpdateRequestStatus(requestId, nextStatus)
      pushToast({
        title: `Status updated: ${nextStatus.replace('_', ' ')}`,
        variant: 'success',
      })
      await onReload()
    } catch (err) {
      pushToast({
        title: 'Status update failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border-subtle bg-surface p-6 text-chassis shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <StatusBadge
              tone={
                isVerified
                  ? isOnline
                    ? 'ready'
                    : 'neutral'
                  : verificationStatus === 'rejected'
                    ? 'emergency'
                    : 'prototype'
              }
            >
              {isVerified
                ? isOnline
                  ? 'Verified · On-Duty'
                  : 'Verified · Off-Duty'
                : verificationStatus === 'rejected'
                  ? 'Application Rejected'
                  : 'Verification Pending'}
            </StatusBadge>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis sm:text-3xl">
              {profile?.mechanicProfile?.workshopName ?? 'Field Mechanic Unit'}
            </h1>
            <p className="mt-2 max-w-[54ch] text-sm leading-6 text-ink-muted">
              {isVerified
                ? 'Manage active jobs, issue multi-line diagnostic quotes, and respond to open roadside requests.'
                : 'Dispatch and On-Duty availability remain locked in PostgreSQL until approved by an Operations Administrator.'}
            </p>
          </div>

          <Button
            disabled={!isVerified}
            loading={dutyBusy}
            onClick={() => void handleToggleDuty()}
            size="lg"
            variant={isOnline ? 'secondary' : 'primary'}
          >
            {!isVerified
              ? 'Duty Status Locked'
              : isOnline
                ? 'Go Off-Duty'
                : 'Go On-Duty'}
          </Button>
        </div>
      </div>

      {!isVerified && (
        <aside
          className="rounded-3xl border border-cat-battery-border bg-cat-battery-soft p-6 text-chassis"
          role="status"
        >
          <div className="flex items-start gap-3">
            <AlertTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-cat-battery-ink" />
            <div>
              <h2 className="font-display text-base font-bold text-cat-battery-ink">
                {verificationStatus === 'rejected'
                  ? 'Mechanic verification rejected'
                  : 'Administrator approval required before accepting jobs'}
              </h2>
              <p className="mt-1 text-sm text-chassis-soft">
                {verificationStatus === 'rejected' &&
                profile?.mechanicProfile?.rejectionReason
                  ? `Reason: ${profile.mechanicProfile.rejectionReason}`
                  : 'Configure your workshop capabilities under Verification & Profile while Operations reviews your onboarding record.'}
              </p>
            </div>
          </div>
        </aside>
      )}

      {isVerified && loading && <WorkspaceSkeletonRows count={2} />}

      {isVerified && !loading && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="space-y-4 xl:col-span-7">
            <h2 className="font-display text-lg font-bold text-chassis">
              Active assigned jobs ({activeJobs.length})
            </h2>
            {activeJobs.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border-strong bg-surface p-6 text-sm text-ink-muted">
                No active assigned jobs right now. Accept an open request from
                the queue.
              </div>
            ) : (
              activeJobs.map((req) => (
                <article
                  key={req.id}
                  className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-base font-bold text-chassis">
                        {categoryMap.get(req.category_id) ?? req.category_id} ·{' '}
                        {formatVehicleTypeLabel(req.vehicle_type)}
                      </p>
                      <p className="mt-1 text-sm font-medium text-chassis">
                        {req.location_description}
                      </p>
                      {req.motoristProfile && (
                        <p className="mt-1 text-xs text-ink-muted">
                          Motorist: {req.motoristProfile.full_name}
                          {req.motoristProfile.phone
                            ? ` · ${req.motoristProfile.phone}`
                            : ''}
                        </p>
                      )}
                      {req.issue_notes && (
                        <p className="mt-1 text-xs text-ink-muted">
                          Issue: {req.issue_notes}
                        </p>
                      )}
                    </div>
                    <RequestStatusPill status={req.status} />
                  </div>

                  <RequestProgressStepper status={req.status} />

                  <div className="mt-4 flex flex-wrap gap-2">
                    {req.status === 'assigned' && (
                      <Button
                        loading={busyId === req.id}
                        onClick={() => void handleAdvance(req.id, 'en_route')}
                        size="md"
                        variant="primary"
                      >
                        Mark En Route
                      </Button>
                    )}
                    {req.status === 'en_route' && (
                      <Button
                        loading={busyId === req.id}
                        onClick={() => void handleAdvance(req.id, 'arrived')}
                        size="md"
                        variant="primary"
                      >
                        Mark Arrived
                      </Button>
                    )}
                    {req.status === 'arrived' && (
                      <Button
                        loading={busyId === req.id}
                        onClick={() => void handleAdvance(req.id, 'diagnosing')}
                        size="md"
                        variant="primary"
                      >
                        Start Diagnostics
                      </Button>
                    )}
                    {req.status === 'quote_approved' && (
                      <Button
                        loading={busyId === req.id}
                        onClick={() => void handleAdvance(req.id, 'servicing')}
                        size="md"
                        variant="emergency"
                      >
                        Begin Approved Servicing
                      </Button>
                    )}
                    {req.status === 'servicing' && (
                      <Button
                        loading={busyId === req.id}
                        onClick={() => void handleAdvance(req.id, 'completed')}
                        size="md"
                        variant="primary"
                      >
                        Mark Job Completed
                      </Button>
                    )}
                    {['diagnosing', 'quote_pending'].includes(req.status) && (
                      <Button
                        loading={busyId === req.id}
                        onClick={() =>
                          void handleAdvance(req.id, 'escalated_towing')
                        }
                        size="md"
                        variant="secondary"
                      >
                        Escalate to Towing
                      </Button>
                    )}
                  </div>

                  {['arrived', 'diagnosing', 'quote_pending'].includes(
                    req.status,
                  ) && (
                    <QuoteComposer
                      onSubmitted={onReload}
                      requestId={req.id}
                    />
                  )}

                  {req.quotes && req.quotes.length > 0 && (
                    <div className="mt-4 space-y-2.5 border-t border-border-subtle pt-4">
                      <h3 className="font-display text-xs font-bold text-ink-subtle">
                        Quotation versions ({req.quotes.length})
                      </h3>
                      {req.quotes.map((q) => (
                        <QuoteVersionCard key={q.id} quote={q} />
                      ))}
                    </div>
                  )}
                </article>
              ))
            )}
          </section>

          <section className="space-y-4 xl:col-span-5">
            <h2 className="font-display text-lg font-bold text-chassis">
              Incoming open queue ({openRequests.length})
            </h2>
            {openRequests.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border-strong bg-surface p-6 text-sm text-ink-muted">
                No unassigned open requests right now.
              </div>
            ) : (
              <div className="space-y-3">
                {openRequests.map((req) => (
                  <article
                    key={req.id}
                    className="rounded-3xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]"
                  >
                    <p className="font-display text-sm font-bold text-chassis">
                      {categoryMap.get(req.category_id) ?? req.category_id} ·{' '}
                      {formatVehicleTypeLabel(req.vehicle_type)}
                    </p>
                    <p className="mt-1 text-xs font-medium text-chassis">
                      {req.location_description}
                    </p>
                    <p className="mt-1 text-[11px] text-ink-subtle tabular-nums">
                      Requested {formatTimestampShort(req.created_at)}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button
                        loading={busyId === req.id}
                        onClick={() => setRequestPendingDecline(req)}
                        size="md"
                        variant="secondary"
                      >
                        Decline
                      </Button>
                      <Button
                        loading={busyId === req.id}
                        onClick={() => void handleAccept(req.id)}
                        size="md"
                        variant="emergency"
                      >
                        Accept job
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <ConfirmDialog
        cancelLabel="Keep in queue"
        confirmLabel="Confirm decline"
        description={
          requestPendingDecline
            ? `Decline open dispatch at "${requestPendingDecline.location_description}"? Other verified mechanics can still pick it up.`
            : ''
        }
        loading={Boolean(
          requestPendingDecline && busyId === requestPendingDecline.id,
        )}
        onCancel={() => {
          setRequestPendingDecline(null)
          setDeclineReason('')
        }}
        onConfirm={() => void handleConfirmDecline()}
        open={Boolean(requestPendingDecline)}
        title="Decline dispatch offer?"
        tone="primary"
      >
        <FormField
          id="mech-decline-reason"
          label="Decline note"
          requirement="optional"
        >
          <TextInput
            id="mech-decline-reason"
            onChange={(e) => setDeclineReason(e.target.value)}
            placeholder="e.g. Out of coverage zone or missing spare equipment"
            value={declineReason}
          />
        </FormField>
      </ConfirmDialog>
    </div>
  )
}

function MechanicVerificationProfileView({
  categories,
}: {
  categories: ServiceCategoryRow[]
}) {
  const { profile, refreshProfile } = useAuth()
  const { pushToast } = useToast()
  const [workshopNameDraft, setWorkshopNameDraft] = useState<string | null>(null)
  const [vehicleSpecsDraft, setVehicleSpecsDraft] = useState<string[] | null>(
    null,
  )
  const [serviceCatsDraft, setServiceCatsDraft] = useState<string[] | null>(null)
  const workshopName =
    workshopNameDraft ?? profile?.mechanicProfile?.workshopName ?? ''
  const vehicleSpecs =
    vehicleSpecsDraft ??
    profile?.mechanicProfile?.vehicleSpecializations ??
    []
  const serviceCats =
    serviceCatsDraft ?? profile?.mechanicProfile?.serviceCategories ?? []
  const [saving, setSaving] = useState(false)

  function toggleValue(list: string[], id: string): string[] {
    return list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!profile) return
    setSaving(true)
    try {
      await updateMyMechanicProfile({
        userId: profile.id,
        workshopName,
        vehicleSpecializations: vehicleSpecs,
        serviceCategories: serviceCats,
      })
      await refreshProfile()
      setWorkshopNameDraft(null)
      setVehicleSpecsDraft(null)
      setServiceCatsDraft(null)
      pushToast({
        title: 'Capabilities saved',
        description: 'Workshop details updated in PostgreSQL.',
        variant: 'success',
      })
    } catch (err) {
      pushToast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis">
          Workshop Verification &amp; Capabilities
        </h1>
        <StatusBadge
          tone={
            profile?.mechanicProfile?.verificationStatus === 'verified'
              ? 'ready'
              : 'prototype'
          }
        >
          Status: {profile?.mechanicProfile?.verificationStatus ?? 'pending'}
        </StatusBadge>
      </div>

      <form className="mt-6 space-y-5" onSubmit={(e) => void handleSave(e)}>
        <FormField
          hint="NID document uploads remain disabled pending retention approval (OPEN_QUESTIONS Q9/Q13)."
          id="mech-workshop"
          label="Workshop or mobile unit name"
          requirement="required"
        >
          <TextInput
            id="mech-workshop"
            onChange={(e) => setWorkshopNameDraft(e.target.value)}
            value={workshopName}
          />
        </FormField>

        <fieldset className="space-y-2">
          <legend className="font-display text-sm font-bold text-chassis">
            Vehicle specializations
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {VEHICLE_SPEC_OPTIONS.map((spec) => {
              const selected = vehicleSpecs.includes(spec.id)
              return (
                <button
                  key={spec.id}
                  aria-pressed={selected}
                  className={[
                    'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-[background-color,border-color] duration-150',
                    selected
                      ? 'border-chassis bg-chassis text-white'
                      : 'border-border-subtle bg-porcelain text-chassis hover:border-border-strong',
                  ].join(' ')}
                  onClick={() =>
                    setVehicleSpecsDraft(toggleValue(vehicleSpecs, spec.id))
                  }
                  type="button"
                >
                  {selected && <CheckIcon className="h-3.5 w-3.5" />}
                  <span>{spec.label}</span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="font-display text-sm font-bold text-chassis">
            Service category capabilities
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {categories.map((cat) => {
              const selected = serviceCats.includes(cat.id)
              return (
                <button
                  key={cat.id}
                  aria-pressed={selected}
                  className={[
                    'inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border px-4 py-2.5 text-left text-xs font-semibold transition-[background-color,border-color] duration-150',
                    selected
                      ? 'border-cat-battery bg-cat-battery-soft text-cat-battery-ink ring-1 ring-cat-battery'
                      : 'border-border-subtle bg-porcelain text-chassis hover:border-border-strong',
                  ].join(' ')}
                  onClick={() =>
                    setServiceCatsDraft(toggleValue(serviceCats, cat.id))
                  }
                  type="button"
                >
                  <WrenchIcon className="h-4 w-4 shrink-0" />
                  <span>{cat.label}</span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <Button loading={saving} size="md" type="submit" variant="primary">
          Save capabilities
        </Button>
      </form>
    </section>
  )
}

function MechanicHistoryView({
  assignedRequests,
  categories,
}: {
  assignedRequests: ServiceRequestRow[]
  categories: ServiceCategoryRow[]
}) {
  const categoryMap = new Map(categories.map((c) => [c.id, c.label]))
  const history = assignedRequests.filter((r) =>
    ['completed', 'cancelled', 'escalated_towing'].includes(r.status),
  )

  return (
    <section className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
      <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis">
        Completed &amp; Closed Jobs ({history.length})
      </h1>
      {history.length === 0 ? (
        <p className="mt-3 text-sm text-ink-muted">
          No completed or closed roadside assignments recorded yet.
        </p>
      ) : (
        <ul className="mt-5 space-y-3">
          {history.map((req) => (
            <li
              key={req.id}
              className="rounded-2xl border border-border-subtle bg-porcelain p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-sm font-bold text-chassis">
                  {categoryMap.get(req.category_id) ?? req.category_id} —{' '}
                  {req.location_description}
                </p>
                <RequestStatusPill status={req.status} />
              </div>
              <p className="mt-1 text-xs text-ink-muted tabular-nums">
                Updated {formatTimestampShort(req.updated_at)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function MechanicWorkspacePage() {
  const { profile } = useAuth()
  const isVerified = canMechanicOperateDispatch(profile)
  const [categories, setCategories] = useState<ServiceCategoryRow[]>([])
  const [openRequests, setOpenRequests] = useState<ServiceRequestRow[]>([])
  const [assignedRequests, setAssignedRequests] = useState<ServiceRequestRow[]>(
    [],
  )
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const reloadData = useCallback(async () => {
    if (!profile) return
    try {
      const cats = await listServiceCategories()
      setCategories(cats)
      if (isVerified) {
        const [openReqs, assignedReqs] = await Promise.all([
          listOpenRequestsForMechanic(),
          listMyAssignedRequests(profile.id),
        ])
        setOpenRequests(openReqs)
        setAssignedRequests(assignedReqs)
      } else {
        setOpenRequests([])
        setAssignedRequests([])
      }
      setLoadError(null)
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to load mechanic dispatch.',
      )
    } finally {
      setLoading(false)
    }
  }, [isVerified, profile])

  useEffect(() => {
    if (!profile) return
    let active = true
    void (async () => {
      try {
        const cats = await listServiceCategories()
        if (!active) return
        setCategories(cats)
        if (isVerified) {
          const [openReqs, assignedReqs] = await Promise.all([
            listOpenRequestsForMechanic(),
            listMyAssignedRequests(profile.id),
          ])
          if (!active) return
          setOpenRequests(openReqs)
          setAssignedRequests(assignedReqs)
        } else {
          setOpenRequests([])
          setAssignedRequests([])
        }
        setLoadError(null)
      } catch (err) {
        if (!active) return
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Unable to load mechanic dispatch.',
        )
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [isVerified, profile])

  return (
    <AppShell
      accentBarClass="bg-cat-battery"
      navItems={MECHANIC_NAV}
      onRefresh={reloadData}
      roleLabel={isVerified ? 'Verified Mechanic' : 'Pending Mechanic'}
      roleTone={isVerified ? 'ready' : 'prototype'}
      workspaceTitle="Mechanic Console"
    >
      {loadError && (
        <WorkspaceErrorBanner
          message={loadError}
          onRetry={() => void reloadData()}
        />
      )}

      <Routes>
        <Route
          element={
            <MechanicDispatchConsole
              assignedRequests={assignedRequests}
              categories={categories}
              loading={loading}
              onReload={reloadData}
              openRequests={openRequests}
            />
          }
          index
        />
        <Route
          element={<MechanicVerificationProfileView categories={categories} />}
          path="verification"
        />
        <Route
          element={
            <MechanicHistoryView
              assignedRequests={assignedRequests}
              categories={categories}
            />
          }
          path="history"
        />
        <Route element={<Navigate replace to="/app/mechanic" />} path="*" />
      </Routes>
    </AppShell>
  )
}
