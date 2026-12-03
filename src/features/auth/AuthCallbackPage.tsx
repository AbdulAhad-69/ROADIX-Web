import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { AlertTriangleIcon, ArrowLeftIcon } from '../../components/ui/index.ts'
import { useAuth } from './authContextStore.ts'
import {
  completeAuthCallback,
  consumeOAuthHandoffIntent,
} from './authService.ts'
import {
  canAccessRedirectTarget,
  getDefaultRouteForRole,
  parseOAuthCallbackParams,
} from './validation.ts'

export function AuthCallbackPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { refreshProfile, submitMechanicOnboarding, isRecoverySession } =
    useAuth()
  const parsed = useMemo(
    () => parseOAuthCallbackParams(location.search, location.hash),
    [location.search, location.hash],
  )
  const callbackSignature = `${location.search}${location.hash}`
  const handledSignatureRef = useRef<string | null>(null)
  const mountedRef = useRef(true)
  const isRecoveryRef = useRef(isRecoverySession)

  useEffect(() => {
    isRecoveryRef.current = isRecoverySession
  }, [isRecoverySession])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const [callbackError, setCallbackError] = useState<string | null>(() => {
    if (parsed.error) {
      return (
        parsed.errorDescription ||
        `Authentication returned error: ${parsed.error}`
      )
    }
    return null
  })

  useEffect(() => {
    if (parsed.error) {
      return
    }
    if (handledSignatureRef.current === callbackSignature) {
      return
    }
    handledSignatureRef.current = callbackSignature

    void (async () => {
      try {
        const callbackResult = await completeAuthCallback(parsed)
        const profile = await refreshProfile()
        if (!mountedRef.current) return

        if (callbackResult.type === 'recovery' || isRecoveryRef.current) {
          navigate('/reset-password?recovery=1', { replace: true })
          return
        }

        if (!profile) {
          setCallbackError(
            'No active authentication session was returned. Try signing in again.',
          )
          return
        }

        const handoff = consumeOAuthHandoffIntent()

        if (
          handoff?.intent === 'mechanic' &&
          profile.role === 'motorist' &&
          !profile.mechanicProfile
        ) {
          if (handoff.workshopName && handoff.workshopName.length >= 2) {
            await submitMechanicOnboarding(handoff.workshopName)
            if (!mountedRef.current) return
            navigate('/app/mechanic', { replace: true })
            return
          }
          navigate('/app/motorist/profile?apply=mechanic', { replace: true })
          return
        }

        const requestedTarget = handoff?.redirectPath ?? null
        const destination =
          requestedTarget && canAccessRedirectTarget(profile, requestedTarget)
            ? requestedTarget
            : getDefaultRouteForRole(profile)

        navigate(destination, { replace: true })
      } catch (err) {
        if (!mountedRef.current) return
        setCallbackError(
          err instanceof Error
            ? err.message
            : 'Unable to complete authentication callback.',
        )
      }
    })()
  }, [
    callbackSignature,
    navigate,
    parsed,
    refreshProfile,
    submitMechanicOnboarding,
  ])

  return (
    <div className="roadix-light-grid flex min-h-screen flex-col items-center justify-center bg-porcelain px-4 text-chassis">
      <div className="roadix-step-enter w-full max-w-md rounded-3xl border border-border-subtle bg-white p-8 shadow-[var(--shadow-card)]">
        {callbackError ? (
          <div className="space-y-4">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-crimson-border bg-crimson-soft text-crimson">
              <AlertTriangleIcon className="h-5 w-5" />
            </span>
            <h1 className="font-display text-xl font-extrabold text-chassis">
              Authentication did not complete
            </h1>
            <p className="text-sm leading-6 text-ink-muted" role="alert">
              {callbackError}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                className="inline-flex min-h-11 items-center rounded-xl bg-chassis px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-chassis-soft"
                to="/login"
              >
                Return to Sign in
              </Link>
              <Link
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border-strong bg-surface px-4 py-2.5 text-sm font-semibold text-chassis no-underline hover:bg-surface-subtle"
                to="/"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                <span>Homepage</span>
              </Link>
            </div>
          </div>
        ) : (
          <div
            aria-live="polite"
            className="flex flex-col items-center gap-4 py-4 text-center"
            role="status"
          >
            <span
              aria-hidden="true"
              className="h-7 w-7 animate-spin rounded-full border-2 border-chassis border-t-transparent"
            />
            <div>
              <h1 className="font-display text-lg font-bold text-chassis">
                Completing ROADIX sign-in…
              </h1>
              <p className="mt-1 text-xs text-ink-muted">
                Exchanging PKCE credentials and verifying your PostgreSQL role
                profile.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
