import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router'
import {
  ActivityIcon,
  BadgeCheckIcon,
  Button,
  ClipboardListIcon,
  ConfirmDialog,
  FormField,
  LayoutGridIcon,
  StatusBadge,
  TextInput,
  UserAvatar,
  UsersIcon,
  WorkspaceSkeletonRows,
} from '../../components/ui/index.ts'
import { useToast } from '../../components/ui/toastStore.ts'
import {
  adminGetOverviewStats,
  adminListAllRequests,
  adminListAuditLogs,
  adminListMechanicApplications,
  adminListProfiles,
  adminReassignRequest,
  adminReviewMechanic,
  type AdminOverviewStats,
  type AuditLogRow,
  type MechanicApplicationRow,
  type ProfileSummary,
  type ServiceRequestRow,
} from '../app-data/roadixApi.ts'
import { useAuth } from '../auth/authContextStore.ts'
import { AppShell, type WorkspaceNavItem } from './AppShell.tsx'
import {
  formatTimestampShort,
  formatVehicleTypeLabel,
} from './workspaceFormatters.ts'
import {
  RequestProgressStepper,
  RequestStatusPill,
  WorkspaceErrorBanner,
} from './workspaceShared.tsx'

const ADMIN_NAV: readonly WorkspaceNavItem[] = [
  {
    to: '/app/admin',
    label: 'Operations Overview',
    end: true,
    icon: <LayoutGridIcon className="h-4 w-4" />,
  },
  {
    to: '/app/admin/verifications',
    label: 'Mechanic Verifications',
    icon: <BadgeCheckIcon className="h-4 w-4" />,
  },
  {
    to: '/app/admin/requests',
    label: 'Request Oversight',
    icon: <ClipboardListIcon className="h-4 w-4" />,
  },
  {
    to: '/app/admin/users',
    label: 'Users & Roles',
    icon: <UsersIcon className="h-4 w-4" />,
  },
  {
    to: '/app/admin/audit',
    label: 'Audit Log',
    icon: <ActivityIcon className="h-4 w-4" />,
  },
]

function AdminOverview({
  fullName,
  stats,
  loading,
}: {
  fullName: string
  stats: AdminOverviewStats | null
  loading: boolean
}) {
  const networkMetrics = [
    { label: 'Total accounts', value: stats?.totalUsers ?? 0 },
    { label: 'Motorist accounts', value: stats?.motoristCount ?? 0 },
    { label: 'Verified mechanics', value: stats?.verifiedMechanicCount ?? 0 },
    { label: 'Pending reviews', value: stats?.pendingMechanicCount ?? 0 },
  ]
  const pipelineMetrics = [
    { label: 'Open requests', value: stats?.openRequestCount ?? 0 },
    { label: 'Active dispatches', value: stats?.activeRequestCount ?? 0 },
    { label: 'Completed jobs', value: stats?.completedRequestCount ?? 0 },
    { label: 'Audit events', value: stats?.auditLogCount ?? 0 },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:p-8">
        <div>
          <StatusBadge tone="info">Operations Administrator</StatusBadge>
          <h1 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis sm:text-3xl">
            Operations Command — {fullName}
          </h1>
          <p className="mt-2 max-w-[58ch] text-sm leading-6 text-ink-muted">
            Live database statistics from{' '}
            <code className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-xs">
              public.admin_get_overview_stats()
            </code>
            .
          </p>
        </div>

        <Link
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-chassis px-5 py-2.5 text-xs font-semibold text-white no-underline hover:bg-chassis-soft"
          to="/app/admin/verifications"
        >
          Review mechanic queue
        </Link>
      </div>

      {loading ? (
        <WorkspaceSkeletonRows count={2} />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {networkMetrics.map((m) => (
              <div
                key={m.label}
                className="rounded-3xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]"
              >
                <p className="text-xs font-semibold text-ink-subtle">
                  {m.label}
                </p>
                <p className="mt-2 font-display text-3xl font-extrabold text-chassis tabular-nums">
                  {m.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {pipelineMetrics.map((m) => (
              <div
                key={m.label}
                className="rounded-3xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]"
              >
                <p className="text-xs font-semibold text-ink-subtle">
                  {m.label}
                </p>
                <p className="mt-2 font-display text-3xl font-extrabold text-chassis tabular-nums">
                  {m.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function AdminVerificationsView({
  applications,
  loading,
  onReload,
}: {
  applications: MechanicApplicationRow[]
  loading: boolean
  onReload: () => Promise<void>
}) {
  const { pushToast } = useToast()
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'pending' | 'verified' | 'rejected'
  >('all')
  const [reasons, setReasons] = useState<Record<string, string>>({})
  const [busyId, setBusyId] = useState<string | null>(null)
  const [appPendingReject, setAppPendingReject] =
    useState<MechanicApplicationRow | null>(null)

  async function handleReview(
    mechanicUserId: string,
    decision: 'verified' | 'rejected',
  ) {
    const reason = (reasons[mechanicUserId] ?? '').trim()
    if (decision === 'rejected' && !reason) {
      pushToast({
        title: 'Rejection reason required',
        description: 'Enter why the onboarding application was rejected.',
        variant: 'error',
      })
      return
    }
    setBusyId(mechanicUserId)
    try {
      await adminReviewMechanic({
        mechanicUserId,
        decision,
        reason: reason || undefined,
      })
      pushToast({
        title: `Application ${decision}`,
        description: 'Updated profile role & recorded entry in admin audit log.',
        variant: 'success',
      })
      await onReload()
    } catch (err) {
      pushToast({
        title: 'Review failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      })
    } finally {
      setBusyId(null)
    }
  }

  const visible = applications.filter((a) =>
    statusFilter === 'all' ? true : a.verification_status === statusFilter,
  )

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-border-subtle bg-surface p-6 sm:p-8">
        <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis">
          Mechanic Verifications ({applications.length})
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Approvals promote <code className="font-mono text-xs">profiles.role</code>{' '}
          to <code className="font-mono text-xs">mechanic</code> and log to{' '}
          <code className="font-mono text-xs">admin_audit_logs</code>.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {(['all', 'pending', 'verified', 'rejected'] as const).map((tab) => (
            <button
              key={tab}
              aria-pressed={statusFilter === tab}
              className={[
                'min-h-10 cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize',
                statusFilter === tab
                  ? 'bg-chassis text-white'
                  : 'border border-border-subtle bg-porcelain text-ink-muted hover:text-chassis',
              ].join(' ')}
              onClick={() => setStatusFilter(tab)}
              type="button"
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <WorkspaceSkeletonRows count={2} />
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border-strong bg-surface p-6 text-sm text-ink-muted">
          No mechanic applications match the selected filter.
        </div>
      ) : (
        visible.map((app) => (
          <article
            key={app.id}
            className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)]"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-chassis">
                  {app.workshop_name ?? 'Unnamed Workshop'}
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Applicant: {app.profile?.full_name ?? app.user_id} (
                  {app.profile?.email ?? 'no email'}) · Applied{' '}
                  {formatTimestampShort(app.created_at)}
                </p>
              </div>
              <StatusBadge
                tone={
                  app.verification_status === 'verified'
                    ? 'ready'
                    : app.verification_status === 'rejected'
                      ? 'emergency'
                      : 'prototype'
                }
              >
                {app.verification_status}
              </StatusBadge>
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <FormField
                  id={`reason-${app.user_id}`}
                  label="Review note / rejection reason"
                >
                  <TextInput
                    id={`reason-${app.user_id}`}
                    onChange={(e) =>
                      setReasons((prev) => ({
                        ...prev,
                        [app.user_id]: e.target.value,
                      }))
                    }
                    placeholder="Optional for approval; required for rejection"
                    value={reasons[app.user_id] ?? ''}
                  />
                </FormField>
              </div>

              <div className="flex flex-wrap gap-2">
                {app.verification_status !== 'rejected' && (
                  <Button
                    loading={busyId === app.user_id}
                    onClick={() => setAppPendingReject(app)}
                    size="md"
                    variant="secondary"
                  >
                    Reject
                  </Button>
                )}
                {app.verification_status !== 'verified' && (
                  <Button
                    loading={busyId === app.user_id}
                    onClick={() => void handleReview(app.user_id, 'verified')}
                    size="md"
                    variant="primary"
                  >
                    Verify &amp; Promote
                  </Button>
                )}
              </div>
            </div>
          </article>
        ))
      )}

      <ConfirmDialog
        cancelLabel="Cancel"
        confirmLabel="Confirm rejection"
        description={
          appPendingReject
            ? `Reject onboarding application for ${appPendingReject.workshop_name ?? 'this workshop'}? Dispatch access will stay disabled and the event will be written to admin_audit_logs.`
            : ''
        }
        loading={Boolean(
          appPendingReject && busyId === appPendingReject.user_id,
        )}
        onCancel={() => setAppPendingReject(null)}
        onConfirm={() => {
          if (!appPendingReject) return
          const targetId = appPendingReject.user_id
          setAppPendingReject(null)
          void handleReview(targetId, 'rejected')
        }}
        open={Boolean(appPendingReject)}
        title="Reject mechanic onboarding?"
        tone="danger"
      >
        {appPendingReject && (
          <FormField
            id="modal-reject-reason"
            label="Rejection reason"
            requirement="required"
          >
            <TextInput
              id="modal-reject-reason"
              onChange={(e) =>
                setReasons((prev) => ({
                  ...prev,
                  [appPendingReject.user_id]: e.target.value,
                }))
              }
              placeholder="Enter clear verification rejection reason"
              value={reasons[appPendingReject.user_id] ?? ''}
            />
          </FormField>
        )}
      </ConfirmDialog>
    </div>
  )
}

function AdminRequestsView({
  requests,
  applications,
  loading,
  onReload,
}: {
  requests: ServiceRequestRow[]
  applications: MechanicApplicationRow[]
  loading: boolean
  onReload: () => Promise<void>
}) {
  const { pushToast } = useToast()
  const verifiedMechanics = applications.filter(
    (a) => a.verification_status === 'verified',
  )
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'active' | 'closed'>('all')
  const [selectedMech, setSelectedMech] = useState<Record<string, string>>({})
  const [reasons, setReasons] = useState<Record<string, string>>({})
  const [busyId, setBusyId] = useState<string | null>(null)

  async function handleReassign(requestId: string) {
    const mechanicUserId =
      selectedMech[requestId] ?? verifiedMechanics[0]?.user_id ?? ''
    const reason = (reasons[requestId] ?? '').trim()
    if (!mechanicUserId || !reason) {
      pushToast({
        title: 'Mechanic and reason required',
        description: 'Manual overrides require an operational reason.',
        variant: 'error',
      })
      return
    }
    setBusyId(requestId)
    try {
      await adminReassignRequest({ requestId, mechanicUserId, reason })
      setReasons((prev) => ({ ...prev, [requestId]: '' }))
      pushToast({
        title: 'Request reassigned',
        description: 'Logged to audit trail and counterparties notified.',
        variant: 'success',
      })
      await onReload()
    } catch (err) {
      pushToast({
        title: 'Reassignment failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      })
    } finally {
      setBusyId(null)
    }
  }

  const visible = requests.filter((req) => {
    const isClosed = ['completed', 'cancelled', 'escalated_towing'].includes(
      req.status,
    )
    if (statusFilter === 'open') return req.status === 'requested'
    if (statusFilter === 'active') return req.status !== 'requested' && !isClosed
    if (statusFilter === 'closed') return isClosed
    return true
  })

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-border-subtle bg-surface p-6 sm:p-8">
        <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis">
          Assistance Request Oversight ({requests.length})
        </h1>
        <div className="mt-4 flex flex-wrap gap-2">
          {(['all', 'open', 'active', 'closed'] as const).map((tab) => (
            <button
              key={tab}
              aria-pressed={statusFilter === tab}
              className={[
                'min-h-10 cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize',
                statusFilter === tab
                  ? 'bg-chassis text-white'
                  : 'border border-border-subtle bg-porcelain text-ink-muted hover:text-chassis',
              ].join(' ')}
              onClick={() => setStatusFilter(tab)}
              type="button"
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <WorkspaceSkeletonRows count={2} />
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border-strong bg-surface p-6 text-sm text-ink-muted">
          No service requests match the current filter.
        </div>
      ) : (
        visible.map((req) => {
          const isClosed = [
            'completed',
            'cancelled',
            'escalated_towing',
          ].includes(req.status)
          return (
            <article
              key={req.id}
              className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-base font-bold text-chassis">
                    {req.location_description}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Motorist: {req.motoristProfile?.full_name ?? req.motorist_id}{' '}
                    · {formatVehicleTypeLabel(req.vehicle_type)} · Mechanic:{' '}
                    {req.mechanicProfile?.full_name ?? 'Unassigned'}
                  </p>
                </div>
                <RequestStatusPill status={req.status} />
              </div>

              <RequestProgressStepper status={req.status} />

              {!isClosed && verifiedMechanics.length > 0 && (
                <div className="mt-4 flex flex-col gap-3 border-t border-border-subtle pt-4 sm:flex-row sm:items-end">
                  <div className="sm:w-64">
                    <FormField id={`adm-mech-${req.id}`} label="Assign mechanic">
                      <select
                        className="block min-h-12 w-full rounded-xl border border-border-strong bg-surface px-3 text-sm text-chassis"
                        id={`adm-mech-${req.id}`}
                        onChange={(e) =>
                          setSelectedMech((prev) => ({
                            ...prev,
                            [req.id]: e.target.value,
                          }))
                        }
                        value={
                          selectedMech[req.id] ?? verifiedMechanics[0].user_id
                        }
                      >
                        {verifiedMechanics.map((m) => (
                          <option key={m.user_id} value={m.user_id}>
                            {m.workshop_name ?? m.profile?.full_name ?? m.user_id}
                          </option>
                        ))}
                      </select>
                    </FormField>
                  </div>

                  <div className="flex-1">
                    <FormField
                      id={`adm-reason-${req.id}`}
                      label="Override reason"
                      requirement="required"
                    >
                      <TextInput
                        id={`adm-reason-${req.id}`}
                        onChange={(e) =>
                          setReasons((prev) => ({
                            ...prev,
                            [req.id]: e.target.value,
                          }))
                        }
                        placeholder="Mandatory audit reason for manual assignment"
                        value={reasons[req.id] ?? ''}
                      />
                    </FormField>
                  </div>

                  <Button
                    loading={busyId === req.id}
                    onClick={() => void handleReassign(req.id)}
                    size="md"
                    variant="primary"
                  >
                    Assign / Reassign
                  </Button>
                </div>
              )}
            </article>
          )
        })
      )}
    </div>
  )
}

function AdminUsersView({
  profiles,
  loading,
}: {
  profiles: ProfileSummary[]
  loading: boolean
}) {
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | 'motorist' | 'mechanic' | 'admin'>('all')

  const filtered = profiles.filter((p) => {
    const matchesRole = roleFilter === 'all' || p.role === roleFilter
    const q = search.trim().toLowerCase()
    const matchesQuery =
      !q ||
      p.full_name.toLowerCase().includes(q) ||
      (p.email ?? '').toLowerCase().includes(q)
    return matchesRole && matchesQuery
  })

  return (
    <section className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis">
            Platform Users &amp; Roles ({profiles.length})
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Authoritative server-controlled role assignments from PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-56">
            <TextInput
              aria-label="Filter users by name or email"
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email…"
              value={search}
            />
          </div>
          <select
            aria-label="Filter by role"
            className="min-h-12 rounded-xl border border-border-strong bg-surface px-3 text-xs font-semibold text-chassis"
            onChange={(e) =>
              setRoleFilter(
                e.target.value as 'all' | 'motorist' | 'mechanic' | 'admin',
              )
            }
            value={roleFilter}
          >
            <option value="all">All roles</option>
            <option value="motorist">Motorist</option>
            <option value="mechanic">Mechanic</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="mt-6">
          <WorkspaceSkeletonRows count={2} />
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs font-semibold text-ink-subtle">
                <th className="py-3 pr-4">User</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Active Role</th>
                <th className="py-3 pr-4">Signup Request</th>
                <th className="py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <UserAvatar
                        avatarUrl={p.avatar_url}
                        fullName={p.full_name}
                        size="sm"
                      />
                      <span className="font-semibold text-chassis">
                        {p.full_name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-xs text-ink-muted">
                    {p.email ?? '—'}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge
                      tone={
                        p.role === 'admin'
                          ? 'info'
                          : p.role === 'mechanic'
                            ? 'ready'
                            : 'neutral'
                      }
                    >
                      {p.role}
                    </StatusBadge>
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-ink-muted">
                    {p.requested_role}
                  </td>
                  <td className="py-3 text-xs text-ink-subtle tabular-nums">
                    {formatTimestampShort(p.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function AdminAuditView({
  logs,
  loading,
}: {
  logs: AuditLogRow[]
  loading: boolean
}) {
  return (
    <section className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
      <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis">
        Immutable Administrative Audit Log ({logs.length})
      </h1>
      {loading ? (
        <div className="mt-5">
          <WorkspaceSkeletonRows count={2} />
        </div>
      ) : logs.length === 0 ? (
        <p className="mt-3 text-sm text-ink-muted">
          No administrative actions recorded yet.
        </p>
      ) : (
        <ul className="mt-5 space-y-3">
          {logs.map((entry) => (
            <li
              key={entry.id}
              className="rounded-2xl border border-border-subtle bg-porcelain p-4 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-chassis">
                  {entry.action} ({entry.target_type})
                </span>
                <span className="text-ink-subtle tabular-nums">
                  {formatTimestampShort(entry.created_at)}
                </span>
              </div>
              <p className="mt-1 text-ink-muted">
                Actor:{' '}
                <span className="font-semibold text-chassis">
                  {entry.actorName}
                </span>
                {entry.reason ? ` · Reason: ${entry.reason}` : ''}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function AdminWorkspacePage() {
  const { profile } = useAuth()
  const [stats, setStats] = useState<AdminOverviewStats | null>(null)
  const [applications, setApplications] = useState<MechanicApplicationRow[]>(
    [],
  )
  const [requests, setRequests] = useState<ServiceRequestRow[]>([])
  const [profiles, setProfiles] = useState<ProfileSummary[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const reloadData = useCallback(async () => {
    try {
      const [nextStats, apps, reqs, profs, logs] = await Promise.all([
        adminGetOverviewStats(),
        adminListMechanicApplications(),
        adminListAllRequests(),
        adminListProfiles(),
        adminListAuditLogs(),
      ])
      setStats(nextStats)
      setApplications(apps)
      setRequests(reqs)
      setProfiles(profs)
      setAuditLogs(logs)
      setLoadError(null)
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to load operations database data.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    void Promise.all([
      adminGetOverviewStats(),
      adminListMechanicApplications(),
      adminListAllRequests(),
      adminListProfiles(),
      adminListAuditLogs(),
    ])
      .then(([nextStats, apps, reqs, profs, logs]) => {
        if (!active) return
        setStats(nextStats)
        setApplications(apps)
        setRequests(reqs)
        setProfiles(profs)
        setAuditLogs(logs)
        setLoadError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Unable to load operations database data.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <AppShell
      accentBarClass="bg-cat-tire"
      navItems={ADMIN_NAV}
      onRefresh={reloadData}
      roleLabel="Operations Admin"
      roleTone="info"
      workspaceTitle="Operations Command"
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
            <AdminOverview
              fullName={profile?.fullName ?? 'Admin'}
              loading={loading}
              stats={stats}
            />
          }
          index
        />
        <Route
          element={
            <AdminVerificationsView
              applications={applications}
              loading={loading}
              onReload={reloadData}
            />
          }
          path="verifications"
        />
        <Route
          element={
            <AdminRequestsView
              applications={applications}
              loading={loading}
              onReload={reloadData}
              requests={requests}
            />
          }
          path="requests"
        />
        <Route
          element={<AdminUsersView loading={loading} profiles={profiles} />}
          path="users"
        />
        <Route
          element={<AdminAuditView loading={loading} logs={auditLogs} />}
          path="audit"
        />
        <Route element={<Navigate replace to="/app/admin" />} path="*" />
      </Routes>
    </AppShell>
  )
}
