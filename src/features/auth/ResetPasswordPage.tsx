import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import {
  AlertTriangleIcon,
  Button,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  FormField,
  TextInput,
} from '../../components/ui/index.ts'
import { useAuth } from './authContextStore.ts'
import { AuthLayout } from './AuthLayout.tsx'
import { completeAuthCallback } from './authService.ts'
import {
  getPasswordStrength,
  parseOAuthCallbackParams,
  type ResetPasswordField,
} from './validation.ts'

export function ResetPasswordPage() {
  const { status, updatePassword, refreshProfile } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const parsed = useMemo(
    () => parseOAuthCallbackParams(location.search, location.hash),
    [location.search, location.hash],
  )
  const hasRecoveryToken = Boolean(
    parsed.code || parsed.tokenHash || parsed.accessToken,
  )
  const handledSignatureRef = useRef<string | null>(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const [verifyingLink, setVerifyingLink] = useState(hasRecoveryToken)
  const [linkError, setLinkError] = useState<string | null>(
    parsed.error
      ? parsed.errorDescription || `Recovery link error: ${parsed.error}`
      : null,
  )

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<ResetPasswordField, string>>
  >({})
  const [saved, setSaved] = useState(false)

  const passwordId = useId()
  const confirmId = useId()

  const signature = `${location.search}${location.hash}`

  useEffect(() => {
    if (!hasRecoveryToken || parsed.error) {
      return
    }
    if (handledSignatureRef.current === signature) {
      return
    }
    handledSignatureRef.current = signature

    void (async () => {
      try {
        await completeAuthCallback(parsed)
        await refreshProfile()
      } catch (err) {
        if (!mountedRef.current) return
        setLinkError(
          err instanceof Error
            ? err.message
            : 'Recovery link is invalid or has expired. Request a fresh link.',
        )
      } finally {
        if (mountedRef.current) {
          setVerifyingLink(false)
        }
      }
    })()
  }, [hasRecoveryToken, parsed, refreshProfile, signature])

  useEffect(() => {
    if (!saved) return
    const timer = window.setTimeout(() => {
      navigate('/app', { replace: true })
    }, 1000)
    return () => {
      window.clearTimeout(timer)
    }
  }, [navigate, saved])

  const strength = getPasswordStrength(password)
  const isSessionReady =
    !verifyingLink && !linkError && (status === 'authenticated' || saved)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    const result = await updatePassword({ password, confirmPassword })
    setSubmitting(false)

    if (!result.ok) {
      if (result.fieldErrors) {
        setFieldErrors(
          result.fieldErrors as Partial<Record<ResetPasswordField, string>>,
        )
      }
      setError(result.message)
      return
    }

    setSaved(true)
  }

  return (
    <AuthLayout
      subtitle="Choose a strong new password (8+ characters with at least one letter and one number)."
      title="Set new password"
    >
      <div className="space-y-5">
        {verifyingLink || (status === 'loading' && !linkError) ? (
          <div
            aria-live="polite"
            className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-porcelain p-4 text-xs font-semibold text-chassis"
            role="status"
          >
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-chassis border-t-transparent"
            />
            <span>Verifying your password recovery session…</span>
          </div>
        ) : !isSessionReady ? (
          <div className="space-y-4 rounded-2xl border border-crimson-border bg-crimson-soft p-4">
            <div className="flex items-start gap-2.5 text-xs font-medium leading-5 text-crimson-hover">
              <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {linkError ??
                  'No active password recovery session was detected. Open this page from the reset email link or request a new reset link.'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                className="inline-flex min-h-10 items-center rounded-xl bg-chassis px-4 py-2 text-xs font-semibold text-white no-underline hover:bg-chassis-soft"
                to="/forgot-password"
              >
                Request reset link
              </Link>
              <Link
                className="inline-flex min-h-10 items-center rounded-xl border border-border-strong bg-surface px-4 py-2 text-xs font-semibold text-chassis no-underline hover:bg-surface-subtle"
                to="/login"
              >
                Back to Sign in
              </Link>
            </div>
          </div>
        ) : (
          <>
            {saved && (
              <div
                className="flex items-start gap-2.5 rounded-2xl border border-cat-fuel-border bg-cat-fuel-soft p-4 text-xs font-medium text-cat-fuel-ink"
                role="status"
              >
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Password updated. Redirecting to your workspace…</span>
              </div>
            )}

            {error && (
              <div
                className="flex items-start gap-2.5 rounded-2xl border border-crimson-border bg-crimson-soft p-3.5 text-xs font-medium text-crimson-hover"
                role="alert"
              >
                <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form
              className="space-y-4"
              noValidate
              onSubmit={(e) => void handleSubmit(e)}
            >
              <FormField
                error={fieldErrors.password}
                id={passwordId}
                label="New password"
                requirement="required"
              >
                <div className="space-y-2">
                  <div className="relative">
                    <TextInput
                      aria-invalid={Boolean(fieldErrors.password)}
                      autoComplete="new-password"
                      className="pr-12"
                      hasError={Boolean(fieldErrors.password)}
                      id={passwordId}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        if (fieldErrors.password) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            password: undefined,
                          }))
                        }
                      }}
                      placeholder="Enter new password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                    />
                    <button
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                      aria-pressed={showPassword}
                      className="absolute right-1.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-xl text-ink-muted hover:bg-surface-subtle hover:text-chassis"
                      onClick={() => setShowPassword((v) => !v)}
                      type="button"
                    >
                      {showPassword ? (
                        <EyeOffIcon className="h-4 w-4" />
                      ) : (
                        <EyeIcon className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {password.length > 0 && (
                    <div className="space-y-1.5 rounded-xl border border-border-subtle bg-porcelain p-2.5 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-ink-muted">
                          Strength
                        </span>
                        <span className="font-bold text-chassis">
                          {strength.label}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {[1, 2, 3, 4].map((level) => (
                          <span
                            key={level}
                            className={[
                              'h-1.5 rounded-full transition-colors',
                              strength.score >= level
                                ? strength.score >= 3
                                  ? 'bg-cat-fuel'
                                  : 'bg-cat-battery'
                                : 'bg-border-subtle',
                            ].join(' ')}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </FormField>

              <FormField
                error={fieldErrors.confirmPassword}
                id={confirmId}
                label="Confirm new password"
                requirement="required"
              >
                <div className="relative">
                  <TextInput
                    aria-invalid={Boolean(fieldErrors.confirmPassword)}
                    autoComplete="new-password"
                    className="pr-12"
                    hasError={Boolean(fieldErrors.confirmPassword)}
                    id={confirmId}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value)
                      if (fieldErrors.confirmPassword) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          confirmPassword: undefined,
                        }))
                      }
                    }}
                    placeholder="Re-enter new password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                  />
                  <button
                    aria-label={
                      showConfirmPassword
                        ? 'Hide confirmation password'
                        : 'Show confirmation password'
                    }
                    aria-pressed={showConfirmPassword}
                    className="absolute right-1.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-xl text-ink-muted hover:bg-surface-subtle hover:text-chassis"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    type="button"
                  >
                    {showConfirmPassword ? (
                      <EyeOffIcon className="h-4 w-4" />
                    ) : (
                      <EyeIcon className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </FormField>

              <Button
                className="w-full"
                loading={submitting}
                size="lg"
                type="submit"
                variant="primary"
              >
                Save new password
              </Button>
            </form>
          </>
        )}

        <div className="border-t border-border-subtle pt-5 text-sm text-ink-muted">
          <Link
            className="font-semibold text-chassis underline decoration-border-strong hover:text-crimson"
            to="/login"
          >
            Back to Sign in
          </Link>
        </div>
      </div>
    </AuthLayout>
  )
}
