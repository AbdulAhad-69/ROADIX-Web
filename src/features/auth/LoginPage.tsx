import { useEffect, useId, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import {
  AlertTriangleIcon,
  Button,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  FormField,
  TextInput,
} from '../../components/ui/index.ts'
import { useToast } from '../../components/ui/toastStore.ts'
import { useAuth } from './authContextStore.ts'
import { AuthLayout } from './AuthLayout.tsx'
import { SocialAuthButtons } from './SocialAuthButtons.tsx'
import { SupabaseConfigBanner } from './SupabaseConfigBanner.tsx'
import {
  getDefaultRouteForRole,
  sanitizeRedirectPath,
  validateSignInInput,
  type SignInField,
} from './validation.ts'

export function LoginPage() {
  const {
    status,
    profile,
    configStatus,
    sessionExpired,
    clearSessionExpired,
    signIn,
    resendVerification,
  } = useAuth()
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const redirectParam = sanitizeRedirectPath(searchParams.get('redirect'))
  const isVerifiedRedirect = searchParams.get('verified') === '1'
  const showSessionExpiredBanner =
    sessionExpired || searchParams.get('reason') === 'session_expired'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [resending, setResending] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<SignInField, string>>
  >({})

  const emailId = useId()
  const passwordId = useId()

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => {
      window.clearInterval(timer)
    }
  }, [resendCooldown])

  if (status === 'authenticated' && profile) {
    return (
      <Navigate
        replace
        to={redirectParam ?? getDefaultRouteForRole(profile)}
      />
    )
  }

  const showResendOption = Boolean(
    formError && formError.toLowerCase().includes('not confirmed'),
  )

  function validateSingleField(field: SignInField) {
    const errors = validateSignInInput({ email, password })
    setFieldErrors((prev) => ({
      ...prev,
      [field]: errors[field],
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    clearSessionExpired()

    const errors = validateSignInInput({ email, password })
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }

    setSubmitting(true)
    const result = await signIn({ email, password })
    setSubmitting(false)

    if (!result.ok) {
      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors as Partial<Record<SignInField, string>>)
      }
      setFormError(result.message)
      return
    }

    const nextTarget =
      redirectParam ??
      (result.profile ? getDefaultRouteForRole(result.profile) : '/app')
    navigate(nextTarget, { replace: true })
  }

  async function handleResendConfirmation() {
    if (resendCooldown > 0 || resending) return
    setResending(true)
    const res = await resendVerification(email)
    setResending(false)

    if (!res.ok) {
      pushToast({
        title: 'Resend failed',
        description: res.message,
        variant: 'error',
      })
      return
    }

    setResendCooldown(60)
    pushToast({
      title: 'Verification email sent',
      description: `Check ${email.trim()} to confirm your account before signing in.`,
      variant: 'success',
    })
  }

  return (
    <AuthLayout
      subtitle="Sign in with a connected social provider or your ROADIX email credentials."
      title="Sign in to ROADIX"
    >
      <div className="space-y-5">
        <SupabaseConfigBanner configStatus={configStatus} />

        {showSessionExpiredBanner && (
          <div
            className="flex items-start gap-2.5 rounded-2xl border border-cat-battery-border bg-cat-battery-soft p-3.5 text-xs font-medium leading-5 text-cat-battery-ink"
            role="status"
          >
            <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Your previous session expired or was signed out remotely. Sign in
              again to continue.
            </span>
          </div>
        )}

        {isVerifiedRedirect && (
          <div
            className="flex items-start gap-2.5 rounded-2xl border border-cat-fuel-border bg-cat-fuel-soft p-3.5 text-xs font-medium leading-5 text-cat-fuel-ink"
            role="status"
          >
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Email verification confirmed. Sign in to access your workspace.</span>
          </div>
        )}

        {redirectParam && (
          <div className="rounded-2xl border border-cat-tire-border bg-cat-tire-soft px-4 py-3 text-xs font-medium leading-5 text-cat-tire-ink">
            Authentication required to access{' '}
            <code className="break-all rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold">
              {redirectParam}
            </code>
            .
          </div>
        )}

        <SocialAuthButtons mode="signin" redirectPath={redirectParam} />

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-border-subtle" />
          <span className="mx-3 shrink-0 text-xs font-medium text-ink-subtle">
            or sign in with email
          </span>
          <div className="flex-grow border-t border-border-subtle" />
        </div>

        {formError && (
          <div
            className="space-y-2.5 rounded-2xl border border-crimson-border bg-crimson-soft p-3.5 text-xs font-medium leading-5 text-crimson-hover"
            role="alert"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
            {showResendOption && (
              <button
                className="inline-flex cursor-pointer items-center rounded-lg border border-crimson-border bg-white px-3 py-1.5 text-[11px] font-bold text-chassis hover:bg-porcelain disabled:cursor-not-allowed disabled:opacity-60"
                disabled={resending || resendCooldown > 0}
                onClick={() => void handleResendConfirmation()}
                type="button"
              >
                {resending
                  ? 'Sending link…'
                  : resendCooldown > 0
                    ? `Resend email in ${resendCooldown}s`
                    : 'Resend confirmation email'}
              </button>
            )}
          </div>
        )}

        <form className="space-y-4" noValidate onSubmit={(e) => void handleSubmit(e)}>
          <FormField
            error={fieldErrors.email}
            id={emailId}
            label="Email address"
            requirement="required"
          >
            <TextInput
              aria-describedby={
                fieldErrors.email ? `error-${emailId}` : undefined
              }
              aria-invalid={Boolean(fieldErrors.email)}
              autoComplete="email"
              hasError={Boolean(fieldErrors.email)}
              id={emailId}
              name="email"
              onBlur={() => {
                if (email.trim().length > 0) {
                  validateSingleField('email')
                }
              }}
              onChange={(e) => {
                setEmail(e.target.value)
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }))
                }
              }}
              placeholder="name@example.com"
              type="email"
              value={email}
            />
          </FormField>

          <FormField
            error={fieldErrors.password}
            id={passwordId}
            label="Password"
            requirement="required"
          >
            <div className="space-y-1.5">
              <div className="relative">
                <TextInput
                  aria-describedby={
                    fieldErrors.password ? `error-${passwordId}` : undefined
                  }
                  aria-invalid={Boolean(fieldErrors.password)}
                  autoComplete="current-password"
                  className="pr-12"
                  hasError={Boolean(fieldErrors.password)}
                  id={passwordId}
                  name="password"
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }))
                    }
                  }}
                  placeholder="Enter your password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                />
                <button
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-xl text-ink-muted hover:bg-surface-subtle hover:text-chassis"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? (
                    <EyeOffIcon className="h-4 w-4" />
                  ) : (
                    <EyeIcon className="h-4 w-4" />
                  )}
                </button>
              </div>
              <div className="flex justify-end">
                <Link
                  className="text-xs font-semibold text-ink-muted hover:text-chassis"
                  to="/forgot-password"
                >
                  Forgot password?
                </Link>
              </div>
            </div>
          </FormField>

          <Button
            className="w-full"
            loading={submitting}
            size="lg"
            type="submit"
            variant="primary"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <div className="border-t border-border-subtle pt-5 text-sm text-ink-muted">
          <p>
            New to ROADIX?{' '}
            <Link
              className="font-semibold text-chassis underline decoration-border-strong hover:text-crimson"
              to="/register"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  )
}
