import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, Route, Routes, useSearchParams } from 'react-router'
import { Plus, Star, Trash2, Wrench } from 'lucide-react'
import {
  Button,
  CarIcon,
  CheckIcon,
  ClipboardListIcon,
  ConfirmDialog,
  FormField,
  LayoutGridIcon,
  SlideOver,
  StatusBadge,
  TextArea,
  TextInput,
  UserAvatar,
  UserIcon,
  VehicleTypeIcon,
  WorkspaceSkeletonRows,
} from '../../components/ui/index.ts'
import { useToast } from '../../components/ui/toastStore.ts'
import {
  createServiceRequest,
  createVehicle,
  deleteVehicle,
  listMyRequests,
  listMyVehicles,
  listServiceCategories,
  motoristCancelRequest,
  motoristRespondToQuote,
  setPrimaryVehicle,
  updateMyProfile,
  type ServiceCategoryRow,
  type ServiceRequestRow,
  type VehicleRow,
  type VehicleTypeValue,
} from '../app-data/roadixApi.ts'
import { useAuth } from '../auth/authContextStore.ts'
import { AppShell, type WorkspaceNavItem } from './AppShell.tsx'
import {
  formatTimestampShort,
  formatVehicleTypeLabel,
} from './workspaceFormatters.ts'
import {
  QuoteVersionCard,
  RequestProgressStepper,
  RequestStatusPill,
  ServiceCategoryPicker,
  WorkspaceErrorBanner,
} from './workspaceShared.tsx'

const MOTORIST_NAV: readonly WorkspaceNavItem[] = [
  {
    to: '/app/motorist',
    label: 'Overview',
    end: true,
    icon: <LayoutGridIcon className="h-4 w-4" />,
  },
  {
    to: '/app/motorist/vehicles',
    label: 'My Vehicles',
    icon: <CarIcon className="h-4 w-4" />,
  },
  {
    to: '/app/motorist/requests',
    label: 'Assistance Requests',
    icon: <ClipboardListIcon className="h-4 w-4" />,
  },
  {
    to: '/app/motorist/profile',
    label: 'Account & Safety',
    icon: <UserIcon className="h-4 w-4" />,
  },
]

const VEHICLE_TYPE_OPTIONS: Array<{ value: VehicleTypeValue; label: string }> = [
  { value: 'passenger_car', label: 'Passenger Car' },
  { value: 'motorcycle', label: 'Motorcycle' },
  { value: 'light_commercial_vehicle', label: 'Light Commercial' },
]

function MotoristOverview({
  fullName,
  vehicles,
  requests,
  loading,
}: {
  fullName: string
  vehicles: VehicleRow[]
  requests: ServiceRequestRow[]
  loading: boolean
}) {
  const activeRequests = requests.filter(
    (r) => !['completed', 'cancelled', 'escalated_towing'].includes(r.status),
  )
  const pendingQuotes = activeRequests.filter(
    (r) => r.status === 'quote_pending',
  )
  const latestActive = activeRequests[0] ?? null

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-5 rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:p-8">
        <div>
          <StatusBadge tone="ready">Authenticated Motorist</StatusBadge>
          <h1 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis sm:text-3xl">
            Welcome, {fullName}
          </h1>
          <p className="mt-2 max-w-[54ch] text-sm leading-6 text-ink-muted">
            Manage registered vehicles, create live roadside requests, and
            approve itemized diagnostic quotations before repairs begin.
          </p>
        </div>

        <Link
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-2xl bg-crimson px-6 py-3 text-sm font-semibold text-white no-underline shadow-[var(--shadow-cta)] transition-[background-color,transform] duration-150 hover:bg-crimson-hover active:scale-[0.985]"
          to="/app/motorist/requests?new=1"
        >
          Request roadside help
        </Link>
      </div>

      {loading ? (
        <WorkspaceSkeletonRows count={2} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-border-subtle bg-surface p-6">
              <p className="text-xs font-semibold text-ink-subtle">
                Saved vehicles
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold text-chassis tabular-nums">
                {vehicles.length}
              </p>
              <Link
                className="mt-3 inline-block text-xs font-semibold text-cat-tire-ink hover:underline"
                to="/app/motorist/vehicles"
              >
                Manage garage
              </Link>
            </div>

            <div className="rounded-3xl border border-border-subtle bg-surface p-6">
              <p className="text-xs font-semibold text-ink-subtle">
                Active requests
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold text-chassis tabular-nums">
                {activeRequests.length}
              </p>
              <Link
                className="mt-3 inline-block text-xs font-semibold text-cat-tire-ink hover:underline"
                to="/app/motorist/requests"
              >
                Track &amp; respond
              </Link>
            </div>

            <div className="rounded-3xl border border-border-subtle bg-surface p-6">
              <p className="text-xs font-semibold text-ink-subtle">
                Quotes awaiting approval
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold text-chassis tabular-nums">
                {pendingQuotes.length}
              </p>
              <span className="mt-3 inline-block text-xs text-ink-muted">
                Repair stays locked until approved
              </span>
            </div>
          </div>

          {latestActive ? (
            <section className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-chassis">
                    Latest active request
                  </h2>
                  <p className="mt-1 text-sm font-medium text-chassis">
                    {latestActive.location_description}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                    {formatVehicleTypeLabel(latestActive.vehicle_type)} ·
                    Submitted {formatTimestampShort(latestActive.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <RequestStatusPill status={latestActive.status} />
                  <Link
                    className="inline-flex min-h-10 items-center rounded-xl border border-border-strong bg-surface px-3.5 py-2 text-xs font-semibold text-chassis no-underline hover:bg-surface-subtle"
                    to="/app/motorist/requests"
                  >
                    Open details
                  </Link>
                </div>
              </div>

              <RequestProgressStepper status={latestActive.status} />
            </section>
          ) : (
            <section className="rounded-3xl border border-dashed border-border-strong bg-surface p-8 text-center">
              <h2 className="font-display text-base font-bold text-chassis">
                No active roadside requests
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-ink-muted">
                Keep a primary vehicle saved in your garage so you can dispatch
                verified assistance in seconds when needed.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  className="inline-flex min-h-11 items-center rounded-xl bg-chassis px-4 py-2 text-xs font-semibold text-white no-underline hover:bg-chassis-soft"
                  to="/app/motorist/vehicles"
                >
                  Open My Vehicles
                </Link>
                <Link
                  className="inline-flex min-h-11 items-center rounded-xl border border-border-strong bg-surface px-4 py-2 text-xs font-semibold text-chassis no-underline hover:bg-surface-subtle"
                  to="/app/motorist/requests?new=1"
                >
                  New Assistance Request
                </Link>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}

function MotoristVehiclesView({
  ownerId,
  vehicles,
  loading,
  onReload,
}: {
  ownerId: string
  vehicles: VehicleRow[]
  loading: boolean
  onReload: () => Promise<void>
}) {
  const { pushToast } = useToast()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [vehicleType, setVehicleType] =
    useState<VehicleTypeValue>('passenger_car')
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')
  const [year, setYear] = useState('')
  const [licensePlate, setLicensePlate] = useState('')
  const [color, setColor] = useState('')
  const [isPrimary, setIsPrimary] = useState(vehicles.length === 0)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [vehiclePendingDelete, setVehiclePendingDelete] =
    useState<VehicleRow | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleAddVehicle(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    if (!make.trim() || !model.trim() || licensePlate.trim().length < 2) {
      setError('Enter vehicle make, model, and license plate.')
      return
    }
    const parsedYear = year.trim() ? Number.parseInt(year.trim(), 10) : null
    if (
      parsedYear !== null &&
      (Number.isNaN(parsedYear) || parsedYear < 1950 || parsedYear > 2100)
    ) {
      setError('Enter a valid model year between 1950 and 2100.')
      return
    }

    setSaving(true)
    try {
      await createVehicle({
        ownerId,
        vehicleType,
        make,
        model,
        year: parsedYear,
        licensePlate,
        color: color.trim() || null,
        isPrimary: isPrimary || vehicles.length === 0,
      })
      setMake('')
      setModel('')
      setYear('')
      setLicensePlate('')
      setColor('')
      setIsPrimary(false)
      setDrawerOpen(false)
      pushToast({
        title: 'Vehicle saved',
        description: 'Added to your registered ROADIX garage.',
        variant: 'success',
      })
      await onReload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save vehicle.')
    } finally {
      setSaving(false)
    }
  }

  async function handleSetPrimary(vehicleId: string) {
    setBusyId(vehicleId)
    try {
      await setPrimaryVehicle(vehicleId)
      pushToast({ title: 'Primary vehicle updated', variant: 'success' })
      await onReload()
    } catch (err) {
      pushToast({
        title: 'Could not update primary vehicle',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      })
    } finally {
      setBusyId(null)
    }
  }

  async function handleConfirmDelete() {
    if (!vehiclePendingDelete) return
    const vehicleId = vehiclePendingDelete.id
    setBusyId(vehicleId)
    try {
      await deleteVehicle(vehicleId)
      setVehiclePendingDelete(null)
      pushToast({ title: 'Vehicle removed', variant: 'info' })
      await onReload()
    } catch (err) {
      pushToast({
        title: 'Could not remove vehicle',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis">
            My Vehicles ({vehicles.length})
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Saved vehicles prefill your assistance requests (SRS FR-M02).
          </p>
        </div>

        <Button
          leadingIcon={<Plus className="h-4 w-4" />}
          onClick={() => setDrawerOpen(true)}
          size="md"
          variant="primary"
        >
          Add vehicle
        </Button>
      </div>

      {loading ? (
        <WorkspaceSkeletonRows count={2} />
      ) : vehicles.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border-strong bg-surface p-8 text-center">
          <p className="font-display text-base font-bold text-chassis">
            Your garage is empty
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Register your car, motorcycle, or light commercial vehicle now.
          </p>
          <div className="mt-4">
            <Button
              leadingIcon={<Plus className="h-4 w-4" />}
              onClick={() => setDrawerOpen(true)}
              size="md"
              variant="secondary"
            >
              Add first vehicle
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {vehicles.map((v) => (
            <article
              key={v.id}
              className="flex flex-col justify-between rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-border-subtle bg-porcelain text-chassis">
                      <VehicleTypeIcon
                        className="h-5 w-5"
                        vehicleType={v.vehicle_type}
                      />
                    </span>
                    <div>
                      <h2 className="font-display text-base font-bold text-chassis">
                        {v.make} {v.model}
                        {v.year ? ` (${v.year})` : ''}
                      </h2>
                      <p className="text-xs text-ink-muted">
                        {formatVehicleTypeLabel(v.vehicle_type)}
                        {v.color ? ` · ${v.color}` : ''}
                      </p>
                    </div>
                  </div>
                  {v.is_primary && (
                    <StatusBadge tone="ready">Primary</StatusBadge>
                  )}
                </div>

                <div className="mt-4 inline-flex items-center rounded-xl border border-border-strong bg-porcelain px-3 py-1.5 font-mono text-xs font-bold tracking-wider text-chassis tabular-nums">
                  {v.license_plate}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-border-subtle pt-4">
                {!v.is_primary && (
                  <Button
                    leadingIcon={<Star className="h-3.5 w-3.5" />}
                    loading={busyId === v.id}
                    onClick={() => void handleSetPrimary(v.id)}
                    size="md"
                    variant="secondary"
                  >
                    Set primary
                  </Button>
                )}
                <Button
                  leadingIcon={<Trash2 className="h-3.5 w-3.5" />}
                  loading={busyId === v.id}
                  onClick={() => setVehiclePendingDelete(v)}
                  size="md"
                  variant="ghost"
                >
                  Remove
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <SlideOver
        description="Save a passenger car, motorcycle, or light commercial vehicle in PostgreSQL."
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        title="Register Vehicle"
      >
        <form className="space-y-4" onSubmit={(e) => void handleAddVehicle(e)}>
          {error && (
            <p
              className="rounded-2xl border border-crimson-border bg-crimson-soft p-3 text-xs font-medium text-crimson-hover"
              role="alert"
            >
              {error}
            </p>
          )}

          <fieldset className="space-y-2">
            <legend className="font-display text-sm font-bold text-chassis">
              Vehicle type
            </legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {VEHICLE_TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  aria-pressed={vehicleType === opt.value}
                  className={[
                    'flex min-h-12 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border p-3 text-xs font-semibold transition-[background-color,border-color] duration-150',
                    vehicleType === opt.value
                      ? 'border-chassis bg-porcelain ring-1 ring-chassis text-chassis'
                      : 'border-border-subtle bg-surface text-ink-muted hover:border-border-strong',
                  ].join(' ')}
                  onClick={() => setVehicleType(opt.value)}
                  type="button"
                >
                  <VehicleTypeIcon
                    className="h-4 w-4"
                    vehicleType={opt.value}
                  />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <FormField id="veh-plate" label="License plate" requirement="required">
            <TextInput
              id="veh-plate"
              onChange={(e) => setLicensePlate(e.target.value)}
              placeholder="e.g. DHAKA-GA-11-2233"
              value={licensePlate}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="veh-make" label="Make" requirement="required">
              <TextInput
                id="veh-make"
                onChange={(e) => setMake(e.target.value)}
                placeholder="e.g. Toyota"
                value={make}
              />
            </FormField>

            <FormField id="veh-model" label="Model" requirement="required">
              <TextInput
                id="veh-model"
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g. Corolla Axio"
                value={model}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="veh-year" label="Year" requirement="optional">
              <TextInput
                id="veh-year"
                inputMode="numeric"
                onChange={(e) => setYear(e.target.value)}
                placeholder="e.g. 2020"
                value={year}
              />
            </FormField>

            <FormField id="veh-color" label="Color" requirement="optional">
              <TextInput
                id="veh-color"
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g. Pearl White"
                value={color}
              />
            </FormField>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-chassis">
            <input
              checked={isPrimary}
              className="h-4 w-4 accent-crimson"
              onChange={(e) => setIsPrimary(e.target.checked)}
              type="checkbox"
            />
            <span>Set as primary vehicle</span>
          </label>

          <div className="flex justify-end gap-2.5 border-t border-border-subtle pt-4">
            <Button
              onClick={() => setDrawerOpen(false)}
              size="md"
              variant="secondary"
            >
              Cancel
            </Button>
            <Button loading={saving} size="md" type="submit" variant="primary">
              Save vehicle
            </Button>
          </div>
        </form>
      </SlideOver>

      <ConfirmDialog
        confirmLabel="Remove vehicle"
        description={
          vehiclePendingDelete
            ? `Remove ${vehiclePendingDelete.make} ${vehiclePendingDelete.model} (${vehiclePendingDelete.license_plate}) from your saved garage?`
            : ''
        }
        loading={Boolean(
          vehiclePendingDelete && busyId === vehiclePendingDelete.id,
        )}
        onCancel={() => setVehiclePendingDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
        open={Boolean(vehiclePendingDelete)}
        title="Remove saved vehicle?"
        tone="danger"
      />
    </div>
  )
}

type RequestFilterTab = 'all' | 'active' | 'completed' | 'cancelled'

function MotoristRequestsView({
  motoristId,
  vehicles,
  categories,
  requests,
  loading,
  onReload,
}: {
  motoristId: string
  vehicles: VehicleRow[]
  categories: ServiceCategoryRow[]
  requests: ServiceRequestRow[]
  loading: boolean
  onReload: () => Promise<void>
}) {
  const { pushToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const [drawerOpen, setDrawerOpen] = useState(
    () => searchParams.get('new') === '1',
  )
  const [filterTab, setFilterTab] = useState<RequestFilterTab>('all')

  const defaultVehicle = vehicles.find((v) => v.is_primary) ?? vehicles[0] ?? null
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null)
  const resolvedVehicleId =
    selectedVehicleId !== null
      ? selectedVehicleId
      : (defaultVehicle?.id ?? '')
  const resolvedVehicle = vehicles.find((v) => v.id === resolvedVehicleId) ?? null
  const [customVehicleType, setCustomVehicleType] =
    useState<VehicleTypeValue>('passenger_car')
  const effectiveVehicleType = resolvedVehicle?.vehicle_type ?? customVehicleType
  const initialCategoryParam = searchParams.get('category')
  const [categoryId, setCategoryId] = useState<string>(
    () => initialCategoryParam ?? categories[0]?.id ?? 'battery_electrical',
  )
  const [locationDescription, setLocationDescription] = useState('')
  const [landmarkNotes, setLandmarkNotes] = useState('')
  const [issueNotes, setIssueNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [revisionNotes, setRevisionNotes] = useState<Record<string, string>>({})
  const [requestPendingCancel, setRequestPendingCancel] =
    useState<ServiceRequestRow | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const activeCategoryId = categories.some((c) => c.id === categoryId)
    ? categoryId
    : (categories[0]?.id ?? 'battery_electrical')

  function closeDrawer() {
    setDrawerOpen(false)
    if (searchParams.has('new') || searchParams.has('category')) {
      setSearchParams({}, { replace: true })
    }
  }

  function handleVehicleChange(nextVehicleId: string) {
    setSelectedVehicleId(nextVehicleId)
    const found = vehicles.find((v) => v.id === nextVehicleId)
    if (found) {
      setCustomVehicleType(found.vehicle_type)
    }
  }

  async function handleCreateRequest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setFormError(null)

    if (locationDescription.trim().length < 5) {
      setFormError('Enter a clear roadside location (at least 5 characters).')
      return
    }

    setSubmitting(true)
    try {
      await createServiceRequest({
        motoristId,
        vehicleId: resolvedVehicleId || null,
        categoryId: activeCategoryId,
        vehicleType: effectiveVehicleType,
        locationDescription,
        landmarkNotes: landmarkNotes.trim() || null,
        issueNotes: issueNotes.trim() || null,
      })
      setLocationDescription('')
      setLandmarkNotes('')
      setIssueNotes('')
      closeDrawer()
      pushToast({
        title: 'Assistance request submitted',
        description: 'Visible immediately in verified mechanics dispatch queues.',
        variant: 'success',
      })
      await onReload()
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to submit request.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleApproveQuote(quoteId: string) {
    setBusyId(quoteId)
    try {
      await motoristRespondToQuote({ quoteId, action: 'approve' })
      pushToast({
        title: 'Quotation approved',
        description: 'Mechanic has been notified to begin servicing.',
        variant: 'success',
      })
      await onReload()
    } catch (err) {
      pushToast({
        title: 'Approval failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      })
    } finally {
      setBusyId(null)
    }
  }

  async function handleRequestRevision(quoteId: string) {
    const note = (revisionNotes[quoteId] ?? '').trim()
    if (!note) {
      pushToast({
        title: 'Revision note required',
        description: 'Explain what the mechanic should clarify or adjust.',
        variant: 'error',
      })
      return
    }
    setBusyId(quoteId)
    try {
      await motoristRespondToQuote({
        quoteId,
        action: 'request_revision',
        revisionNote: note,
      })
      setRevisionNotes((prev) => ({ ...prev, [quoteId]: '' }))
      pushToast({
        title: 'Revision requested',
        description: 'Mechanic was notified to issue a revised quote.',
        variant: 'info',
      })
      await onReload()
    } catch (err) {
      pushToast({
        title: 'Revision request failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      })
    } finally {
      setBusyId(null)
    }
  }

  async function handleConfirmCancelRequest() {
    if (!requestPendingCancel) return
    const requestId = requestPendingCancel.id
    setBusyId(requestId)
    try {
      await motoristCancelRequest({
        requestId,
        reason:
          cancelReason.trim() || 'Cancelled by motorist from web workspace',
      })
      setRequestPendingCancel(null)
      setCancelReason('')
      pushToast({ title: 'Request cancelled', variant: 'info' })
      await onReload()
    } catch (err) {
      pushToast({
        title: 'Cancellation failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      })
    } finally {
      setBusyId(null)
    }
  }

  const categoryMap = new Map(categories.map((c) => [c.id, c.label]))
  const filteredRequests = requests.filter((req) => {
    if (filterTab === 'active') {
      return !['completed', 'cancelled', 'escalated_towing'].includes(
        req.status,
      )
    }
    if (filterTab === 'completed') {
      return req.status === 'completed'
    }
    if (filterTab === 'cancelled') {
      return req.status === 'cancelled' || req.status === 'escalated_towing'
    }
    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis">
            Assistance Requests ({requests.length})
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Track dispatch steps, assigned mechanic contact, and itemized quotes.
          </p>
        </div>

        <Button
          leadingIcon={<Plus className="h-4 w-4" />}
          onClick={() => setDrawerOpen(true)}
          size="md"
          variant="emergency"
        >
          New roadside request
        </Button>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist">
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'active', label: 'Active' },
            { id: 'completed', label: 'Completed' },
            { id: 'cancelled', label: 'Cancelled / Towed' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            aria-selected={filterTab === tab.id}
            className={[
              'min-h-10 cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-[background-color,color] duration-150',
              filterTab === tab.id
                ? 'bg-chassis text-white'
                : 'border border-border-subtle bg-surface text-ink-muted hover:bg-surface-subtle hover:text-chassis',
            ].join(' ')}
            onClick={() => setFilterTab(tab.id)}
            role="tab"
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <WorkspaceSkeletonRows count={2} />
      ) : filteredRequests.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border-strong bg-surface p-8 text-center text-sm text-ink-muted">
          No requests match the selected filter.
        </div>
      ) : (
        <div className="space-y-5">
          {filteredRequests.map((req) => {
            const activeQuote =
              req.quotes?.find((q) => q.status === 'active') ?? null
            const canCancel = [
              'requested',
              'assigned',
              'en_route',
              'arrived',
              'diagnosing',
              'quote_pending',
            ].includes(req.status)

            return (
              <article
                key={req.id}
                className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold text-chassis">
                        {categoryMap.get(req.category_id) ?? req.category_id}
                      </span>
                      <span className="text-xs text-ink-subtle">
                        · {formatVehicleTypeLabel(req.vehicle_type)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-chassis">
                      {req.location_description}
                    </p>
                    {req.landmark_notes && (
                      <p className="mt-0.5 text-xs text-ink-muted">
                        Landmark: {req.landmark_notes}
                      </p>
                    )}
                    {req.issue_notes && (
                      <p className="mt-0.5 text-xs text-ink-muted">
                        Issue: {req.issue_notes}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-ink-subtle tabular-nums">
                      Created {formatTimestampShort(req.created_at)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <RequestStatusPill status={req.status} />
                    {canCancel && (
                      <Button
                        loading={busyId === req.id}
                        onClick={() => setRequestPendingCancel(req)}
                        size="md"
                        variant="ghost"
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>

                <RequestProgressStepper status={req.status} />

                {req.mechanicProfile && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-porcelain p-4 text-xs">
                    <div>
                      <p className="font-display font-bold text-chassis">
                        Assigned mechanic:{' '}
                        {req.mechanicDetails?.workshop_name ??
                          req.mechanicProfile.full_name}
                      </p>
                      <p className="mt-0.5 text-ink-muted">
                        Technician: {req.mechanicProfile.full_name}
                        {req.mechanicProfile.phone
                          ? ` · ${req.mechanicProfile.phone}`
                          : ''}
                      </p>
                    </div>
                    <StatusBadge tone="ready">Verified unit</StatusBadge>
                  </div>
                )}

                {req.quotes && req.quotes.length > 0 && (
                  <div className="mt-5 space-y-3 border-t border-border-subtle pt-4">
                    <h3 className="font-display text-sm font-bold text-chassis">
                      Diagnostic quotations ({req.quotes.length})
                    </h3>

                    {activeQuote && (
                      <div className="space-y-3">
                        <QuoteVersionCard quote={activeQuote} />
                        <div className="flex flex-col gap-3 rounded-2xl border border-cat-battery-border bg-cat-battery-soft/50 p-4 sm:flex-row sm:items-end">
                          <div className="flex-1">
                            <FormField
                              id={`rev-${activeQuote.id}`}
                              label="Revision note (required to request quote adjustment)"
                            >
                              <TextInput
                                id={`rev-${activeQuote.id}`}
                                onChange={(e) =>
                                  setRevisionNotes((prev) => ({
                                    ...prev,
                                    [activeQuote.id]: e.target.value,
                                  }))
                                }
                                placeholder="e.g. Confirm labor fee before replacement"
                                value={revisionNotes[activeQuote.id] ?? ''}
                              />
                            </FormField>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <Button
                              loading={busyId === activeQuote.id}
                              onClick={() =>
                                void handleRequestRevision(activeQuote.id)
                              }
                              size="md"
                              variant="secondary"
                            >
                              Request revision
                            </Button>
                            <Button
                              loading={busyId === activeQuote.id}
                              onClick={() =>
                                void handleApproveQuote(activeQuote.id)
                              }
                              size="md"
                              variant="emergency"
                            >
                              Approve quote
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {req.quotes
                      .filter((q) => q.id !== activeQuote?.id)
                      .map((oldQuote) => (
                        <QuoteVersionCard key={oldQuote.id} quote={oldQuote} />
                      ))}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}

      <SlideOver
        description="Submit a live roadside breakdown request to PostgreSQL for verified mechanic pickup."
        onClose={closeDrawer}
        open={drawerOpen}
        title="New Roadside Assistance Request"
      >
        <form className="space-y-5" onSubmit={(e) => void handleCreateRequest(e)}>
          {formError && (
            <p
              className="rounded-2xl border border-crimson-border bg-crimson-soft p-3 text-xs font-medium text-crimson-hover"
              role="alert"
            >
              {formError}
            </p>
          )}

          {vehicles.length > 0 && (
            <div className="space-y-2">
              <p className="font-display text-sm font-bold text-chassis">
                Registered vehicle
              </p>
              <div className="flex flex-wrap gap-2">
                {vehicles.map((v) => (
                  <button
                    key={v.id}
                    aria-pressed={resolvedVehicleId === v.id}
                    className={[
                      'min-h-10 cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-[background-color,border-color] duration-150',
                      resolvedVehicleId === v.id
                        ? 'border-chassis bg-porcelain ring-1 ring-chassis text-chassis'
                        : 'border-border-subtle bg-surface text-ink-muted hover:border-border-strong',
                    ].join(' ')}
                    onClick={() => handleVehicleChange(v.id)}
                    type="button"
                  >
                    {v.make} {v.model} ({v.license_plate})
                  </button>
                ))}
                <button
                  aria-pressed={resolvedVehicleId === ''}
                  className={[
                    'min-h-10 cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-[background-color,border-color] duration-150',
                    resolvedVehicleId === ''
                      ? 'border-chassis bg-porcelain ring-1 ring-chassis text-chassis'
                      : 'border-border-subtle bg-surface text-ink-muted hover:border-border-strong',
                  ].join(' ')}
                  onClick={() => setSelectedVehicleId('')}
                  type="button"
                >
                  Other / Unregistered
                </button>
              </div>
            </div>
          )}

          {!resolvedVehicleId && (
            <FormField id="req-vtype" label="Vehicle class" requirement="required">
              <div className="grid grid-cols-3 gap-2">
                {VEHICLE_TYPE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    aria-pressed={effectiveVehicleType === opt.value}
                    className={[
                      'min-h-11 cursor-pointer rounded-xl border px-2 py-2 text-xs font-semibold',
                      effectiveVehicleType === opt.value
                        ? 'border-chassis bg-porcelain ring-1 ring-chassis text-chassis'
                        : 'border-border-subtle bg-surface text-ink-muted',
                    ].join(' ')}
                    onClick={() => setCustomVehicleType(opt.value)}
                    type="button"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </FormField>
          )}

          <div className="space-y-2">
            <p className="font-display text-sm font-bold text-chassis">
              Breakdown category
            </p>
            <ServiceCategoryPicker
              categories={categories}
              onSelect={setCategoryId}
              selectedId={activeCategoryId}
            />
          </div>

          <FormField
            hint="Mapbox coordinates await token approval; include road name, direction, and nearest landmark."
            id="req-location"
            label="Roadside location"
            requirement="required"
          >
            <TextInput
              id="req-location"
              onChange={(e) => setLocationDescription(e.target.value)}
              placeholder="e.g. Kuril Flyover Banani-bound ramp"
              value={locationDescription}
            />
          </FormField>

          <FormField
            id="req-landmark"
            label="Nearest landmark"
            requirement="optional"
          >
            <TextInput
              id="req-landmark"
              onChange={(e) => setLandmarkNotes(e.target.value)}
              placeholder="e.g. Near Bashundhara R/A gate"
              value={landmarkNotes}
            />
          </FormField>

          <FormField
            id="req-notes"
            label="Symptoms or notes"
            requirement="optional"
          >
            <TextArea
              id="req-notes"
              onChange={(e) => setIssueNotes(e.target.value)}
              placeholder="Describe dashboard warnings, noise, or hazards"
              rows={3}
              value={issueNotes}
            />
          </FormField>

          <div className="flex justify-end gap-2.5 border-t border-border-subtle pt-4">
            <Button onClick={closeDrawer} size="md" variant="secondary">
              Cancel
            </Button>
            <Button loading={submitting} size="md" type="submit" variant="emergency">
              Submit request
            </Button>
          </div>
        </form>
      </SlideOver>

      <ConfirmDialog
        cancelLabel="Keep request"
        confirmLabel="Cancel request"
        description={
          requestPendingCancel
            ? `Cancel breakdown request at "${requestPendingCancel.location_description}"?`
            : ''
        }
        loading={Boolean(
          requestPendingCancel && busyId === requestPendingCancel.id,
        )}
        onCancel={() => {
          setRequestPendingCancel(null)
          setCancelReason('')
        }}
        onConfirm={() => void handleConfirmCancelRequest()}
        open={Boolean(requestPendingCancel)}
        title="Cancel roadside request?"
        tone="danger"
      >
        <FormField
          id="cancel-req-reason"
          label="Cancellation reason"
          requirement="optional"
        >
          <TextInput
            id="cancel-req-reason"
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="e.g. Resolved locally or no longer needed"
            value={cancelReason}
          />
        </FormField>
      </ConfirmDialog>
    </div>
  )
}

function MotoristProfileView() {
  const {
    user,
    profile,
    refreshProfile,
    updatePassword,
    submitMechanicOnboarding,
  } = useAuth()
  const { pushToast } = useToast()
  const [searchParams] = useSearchParams()
  const applyMechanicParam = searchParams.get('apply') === 'mechanic'

  const [fullNameDraft, setFullNameDraft] = useState<string | null>(null)
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null)
  const fullName = fullNameDraft ?? profile?.fullName ?? ''
  const phone = phoneDraft ?? profile?.phone ?? ''
  const [savingProfile, setSavingProfile] = useState(false)

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)

  const [workshopNameDraft, setWorkshopNameDraft] = useState<string | null>(null)
  const workshopName =
    workshopNameDraft ?? profile?.mechanicProfile?.workshopName ?? ''
  const [applyingMechanic, setApplyingMechanic] = useState(false)

  async function handleSaveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!profile) return
    if (fullName.trim().length < 2) {
      pushToast({
        title: 'Invalid name',
        description: 'Enter at least 2 characters.',
        variant: 'error',
      })
      return
    }
    setSavingProfile(true)
    try {
      await updateMyProfile({
        userId: profile.id,
        fullName,
        phone: phone.trim() || null,
      })
      await refreshProfile()
      setFullNameDraft(null)
      setPhoneDraft(null)
      pushToast({ title: 'Profile updated', variant: 'success' })
    } catch (err) {
      pushToast({
        title: 'Update failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      })
    } finally {
      setSavingProfile(false)
    }
  }

  async function handleUpdatePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setPasswordError(null)
    setSavingPassword(true)
    const res = await updatePassword({ password: newPassword, confirmPassword })
    setSavingPassword(false)
    if (!res.ok) {
      setPasswordError(res.message)
      return
    }
    setNewPassword('')
    setConfirmPassword('')
    pushToast({
      title: 'Password updated',
      description: 'Your Supabase login credentials were updated.',
      variant: 'success',
    })
  }

  async function handleMechanicApplication(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setApplyingMechanic(true)
    try {
      await submitMechanicOnboarding(workshopName)
      pushToast({
        title: 'Mechanic application submitted',
        description: 'Status set to Pending Verification for admin review.',
        variant: 'success',
      })
    } catch (err) {
      pushToast({
        title: 'Application failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      })
    } finally {
      setApplyingMechanic(false)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <section className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 lg:col-span-7">
        <div className="flex items-center gap-4">
          <UserAvatar
            avatarUrl={profile?.avatarUrl}
            fullName={profile?.fullName ?? 'ROADIX User'}
            size="lg"
          />
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis">
              Account &amp; Safety
            </h1>
            <p className="mt-0.5 text-xs text-ink-muted">
              {profile?.email ?? 'Authenticated account'} · Role:{' '}
              <code className="rounded bg-surface-subtle px-1 py-0.5 font-mono font-semibold text-chassis">
                {profile?.role}
              </code>
            </p>
          </div>
        </div>

        <form className="mt-6 space-y-4" onSubmit={(e) => void handleSaveProfile(e)}>
          <FormField id="prof-name" label="Full name" requirement="required">
            <TextInput
              id="prof-name"
              onChange={(e) => setFullNameDraft(e.target.value)}
              value={fullName}
            />
          </FormField>

          <FormField id="prof-phone" label="Phone number" requirement="optional">
            <TextInput
              id="prof-phone"
              onChange={(e) => setPhoneDraft(e.target.value)}
              placeholder="+880 17XX-XXXXXX"
              value={phone}
            />
          </FormField>

          <Button loading={savingProfile} size="md" type="submit" variant="primary">
            Save profile
          </Button>
        </form>

        <div className="mt-6 border-t border-border-subtle pt-5">
          <h2 className="font-display text-sm font-bold text-chassis">
            Connected authentication identities
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Sign-in providers verified and linked to this ROADIX account.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(user?.identities && user.identities.length > 0
              ? user.identities
              : [{ id: 'primary', provider: 'email' }]
            ).map((identity) => (
              <StatusBadge key={identity.id} tone="info">
                {identity.provider}
              </StatusBadge>
            ))}
          </div>
        </div>
      </section>

      <div className="space-y-6 lg:col-span-5">
        <section className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)]">
          <h2 className="font-display text-base font-bold text-chassis">
            Change password
          </h2>
          <p className="mt-1 text-xs leading-5 text-ink-muted">
            Set or rotate your email login password (optional for social-only
            accounts).
          </p>
          {passwordError && (
            <p
              className="mt-3 rounded-xl border border-crimson-border bg-crimson-soft p-2.5 text-xs text-crimson-hover"
              role="alert"
            >
              {passwordError}
            </p>
          )}
          <form className="mt-4 space-y-3" onSubmit={(e) => void handleUpdatePassword(e)}>
            <FormField id="acct-pw" label="New password" requirement="required">
              <TextInput
                autoComplete="new-password"
                id="acct-pw"
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars, letter + digit"
                type="password"
                value={newPassword}
              />
            </FormField>
            <FormField
              id="acct-pw-confirm"
              label="Confirm password"
              requirement="required"
            >
              <TextInput
                autoComplete="new-password"
                id="acct-pw-confirm"
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                type="password"
                value={confirmPassword}
              />
            </FormField>
            <Button
              loading={savingPassword}
              size="md"
              type="submit"
              variant="secondary"
            >
              Update password
            </Button>
          </form>
        </section>

        <section
          className={[
            'rounded-3xl border bg-surface p-6 shadow-[var(--shadow-card)]',
            applyMechanicParam
              ? 'border-cat-battery ring-2 ring-cat-battery/25'
              : 'border-border-subtle',
          ].join(' ')}
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-cat-battery-soft text-cat-battery-ink">
              <Wrench className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-chassis">
                Mechanic onboarding
              </h2>
              <p className="text-xs text-ink-muted">
                Apply to join as a verified roadside technician.
              </p>
            </div>
          </div>

          {profile?.mechanicProfile ? (
            <div className="mt-4 rounded-2xl border border-cat-fuel-border bg-cat-fuel-soft p-3.5 text-xs text-cat-fuel-ink">
              <p className="flex items-center gap-1.5 font-bold">
                <CheckIcon className="h-4 w-4" />
                <span>
                  Application recorded ({profile.mechanicProfile.verificationStatus})
                </span>
              </p>
              <Link
                className="mt-2 inline-block font-semibold underline"
                to="/app/mechanic"
              >
                Open Mechanic Console
              </Link>
            </div>
          ) : (
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => void handleMechanicApplication(e)}
            >
              <FormField
                id="apply-workshop"
                label="Workshop or unit name"
                requirement="required"
              >
                <TextInput
                  id="apply-workshop"
                  onChange={(e) => setWorkshopNameDraft(e.target.value)}
                  placeholder="e.g. Banani Mobile Rescue Unit"
                  value={workshopName}
                />
              </FormField>
              <Button
                loading={applyingMechanic}
                size="md"
                type="submit"
                variant="primary"
              >
                Submit mechanic application
              </Button>
            </form>
          )}
        </section>
      </div>
    </div>
  )
}

export function MotoristWorkspacePage() {
  const { profile } = useAuth()
  const [vehicles, setVehicles] = useState<VehicleRow[]>([])
  const [categories, setCategories] = useState<ServiceCategoryRow[]>([])
  const [requests, setRequests] = useState<ServiceRequestRow[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const reloadData = useCallback(async () => {
    if (!profile) return
    try {
      const [veh, cats, reqs] = await Promise.all([
        listMyVehicles(profile.id),
        listServiceCategories(),
        listMyRequests(profile.id),
      ])
      setVehicles(veh)
      setCategories(cats)
      setRequests(reqs)
      setLoadError(null)
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to load motorist data.',
      )
    } finally {
      setLoading(false)
    }
  }, [profile])

  useEffect(() => {
    if (!profile) return
    let active = true
    void Promise.all([
      listMyVehicles(profile.id),
      listServiceCategories(),
      listMyRequests(profile.id),
    ])
      .then(([veh, cats, reqs]) => {
        if (!active) return
        setVehicles(veh)
        setCategories(cats)
        setRequests(reqs)
        setLoadError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setLoadError(
          err instanceof Error ? err.message : 'Unable to load motorist data.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [profile])

  return (
    <AppShell
      accentBarClass="bg-crimson"
      navItems={MOTORIST_NAV}
      onRefresh={reloadData}
      roleLabel="Motorist"
      roleTone="ready"
      workspaceTitle="Motorist Portal"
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
            <MotoristOverview
              fullName={profile?.fullName ?? 'Motorist'}
              loading={loading}
              requests={requests}
              vehicles={vehicles}
            />
          }
          index
        />
        <Route
          element={
            <MotoristVehiclesView
              loading={loading}
              onReload={reloadData}
              ownerId={profile?.id ?? ''}
              vehicles={vehicles}
            />
          }
          path="vehicles"
        />
        <Route
          element={
            <MotoristRequestsView
              categories={categories}
              loading={loading}
              motoristId={profile?.id ?? ''}
              onReload={reloadData}
              requests={requests}
              vehicles={vehicles}
            />
          }
          path="requests"
        />
        <Route element={<MotoristProfileView />} path="profile" />
        <Route element={<Navigate replace to="/app/motorist" />} path="*" />
      </Routes>
    </AppShell>
  )
}
