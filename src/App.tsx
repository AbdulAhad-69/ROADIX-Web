import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { LoginPage } from './features/auth/LoginPage.tsx'
import { RegisterPage } from './features/auth/RegisterPage.tsx'
import { ProtectedRoute, RoleRedirect } from './features/auth/RouteGuards.tsx'
import { AppEntryPage } from './features/home/AppEntryPage.tsx'

const ForgotPasswordPage = lazy(() =>
  import('./features/auth/ForgotPasswordPage.tsx').then((m) => ({
    default: m.ForgotPasswordPage,
  })),
)
const ResetPasswordPage = lazy(() =>
  import('./features/auth/ResetPasswordPage.tsx').then((m) => ({
    default: m.ResetPasswordPage,
  })),
)
const AuthCallbackPage = lazy(() =>
  import('./features/auth/AuthCallbackPage.tsx').then((m) => ({
    default: m.AuthCallbackPage,
  })),
)
const UnauthorizedPage = lazy(() =>
  import('./features/auth/UnauthorizedPage.tsx').then((m) => ({
    default: m.UnauthorizedPage,
  })),
)
const MotoristWorkspacePage = lazy(() =>
  import('./features/workspace/MotoristWorkspacePage.tsx').then((m) => ({
    default: m.MotoristWorkspacePage,
  })),
)
const MechanicWorkspacePage = lazy(() =>
  import('./features/workspace/MechanicWorkspacePage.tsx').then((m) => ({
    default: m.MechanicWorkspacePage,
  })),
)
const AdminWorkspacePage = lazy(() =>
  import('./features/workspace/AdminWorkspacePage.tsx').then((m) => ({
    default: m.AdminWorkspacePage,
  })),
)

function RouteLoadingFallback() {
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
        <span className="text-sm font-semibold">Loading ROADIX view…</span>
      </div>
    </div>
  )
}

function App() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route element={<AppEntryPage />} path="/" />
        <Route element={<LoginPage />} path="/login" />
        <Route element={<RegisterPage />} path="/register" />
        <Route element={<ForgotPasswordPage />} path="/forgot-password" />
        <Route element={<ResetPasswordPage />} path="/reset-password" />
        <Route element={<AuthCallbackPage />} path="/auth/callback" />
        <Route element={<UnauthorizedPage />} path="/unauthorized" />

        <Route element={<RoleRedirect />} path="/app" />

        <Route
          element={
            <ProtectedRoute allowedRoles={['motorist']}>
              <MotoristWorkspacePage />
            </ProtectedRoute>
          }
          path="/app/motorist/*"
        />

        <Route
          element={
            <ProtectedRoute allowedRoles={['mechanic']}>
              <MechanicWorkspacePage />
            </ProtectedRoute>
          }
          path="/app/mechanic/*"
        />

        <Route
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminWorkspacePage />
            </ProtectedRoute>
          }
          path="/app/admin/*"
        />

        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
    </Suspense>
  )
}

export default App
