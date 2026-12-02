import { Link, useLocation } from 'react-router'
import {
  ArrowLeftIcon,
  LockIcon,
  SiteFooter,
  SiteHeader,
  StatusBadge,
} from '../../components/ui/index.ts'
import { useAuth } from './authContextStore.ts'
import { getDefaultRouteForRole, getRoleDisplayLabel } from './validation.ts'

interface UnauthorizedRouteState {
  attemptedPath?: string
  currentRole?: string
}

export function UnauthorizedPage() {
  const { status, profile } = useAuth()
  const location = useLocation()
  const state = (location.state as UnauthorizedRouteState | null) ?? null

  const homeWorkspace = profile ? getDefaultRouteForRole(profile) : '/login'

  return (
    <div className="flex min-h-screen flex-col bg-porcelain text-chassis">
      <SiteHeader />

      <main
        className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-14 sm:px-6"
        id="main-content"
      >
        <section
          aria-labelledby="unauthorized-heading"
          className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-crimson-border bg-crimson-soft text-crimson">
              <LockIcon className="h-6 w-6" />
            </span>
            {status === 'authenticated' && profile ? (
              <StatusBadge tone="info">
                Active role: {getRoleDisplayLabel(profile)}
              </StatusBadge>
            ) : (
              <StatusBadge tone="emergency">Access restricted</StatusBadge>
            )}
          </div>

          <h1
            className="mt-6 font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis sm:text-3xl"
            id="unauthorized-heading"
          >
            This workspace is restricted to another role
          </h1>

          <p className="mt-3 text-sm leading-6 text-ink-muted">
            {state?.attemptedPath ? (
              <>
                Your account cannot open{' '}
                <code className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-xs font-semibold text-chassis">
                  {state.attemptedPath}
                </code>
                .{' '}
              </>
            ) : null}
            ROADIX Web isolates Motorist, Mechanic, and Operations Administrator
            routes on both the router and PostgreSQL Row Level Security layers.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {status === 'authenticated' && profile ? (
              <Link
                className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-chassis px-6 py-3 text-sm font-semibold text-white no-underline hover:bg-chassis-soft"
                to={homeWorkspace}
              >
                Open my authorized workspace
              </Link>
            ) : (
              <Link
                className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-chassis px-6 py-3 text-sm font-semibold text-white no-underline hover:bg-chassis-soft"
                to="/login"
              >
                Sign in with authorized account
              </Link>
            )}

            <Link
              className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-border-strong bg-surface px-5 py-3 text-sm font-semibold text-chassis no-underline hover:bg-surface-subtle"
              to="/"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>Return to homepage</span>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
