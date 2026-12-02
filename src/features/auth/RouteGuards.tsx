import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from './authContextStore.ts'
import type { AppRole } from './types.ts'
import { canAccessWorkspace, getDefaultRouteForRole } from './validation.ts'

function AuthHydrationScreen() {
  return (
    <div
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center bg-porcelain px-4 text-chassis"
      role="status"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-surface px-5 py-3.5 shadow-[var(--shadow-card)]">
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-chassis border-t-transparent"
        />
        <span className="text-sm font-semibold">
          Verifying ROADIX Web session…
        </span>
      </div>
    </div>
  )
}

export function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: readonly AppRole[]
  children: ReactNode
}) {
  const { status, profile } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <AuthHydrationScreen />
  }

  if (status !== 'authenticated' || !profile) {
    const redirectTarget = `${location.pathname}${location.search}`
    return (
      <Navigate
        replace
        to={`/login?redirect=${encodeURIComponent(redirectTarget)}`}
      />
    )
  }

  if (!canAccessWorkspace(profile, allowedRoles)) {
    return (
      <Navigate
        replace
        state={{
          attemptedPath: location.pathname,
          currentRole: profile.role,
          allowedRoles,
        }}
        to="/unauthorized"
      />
    )
  }

  return <>{children}</>
}

export function RoleRedirect() {
  const { status, profile } = useAuth()

  if (status === 'loading') {
    return <AuthHydrationScreen />
  }

  if (status !== 'authenticated' || !profile) {
    return <Navigate replace to="/login?redirect=%2Fapp" />
  }

  return <Navigate replace to={getDefaultRouteForRole(profile)} />
}
