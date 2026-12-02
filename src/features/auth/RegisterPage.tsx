import { useEffect, useId, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import {
  AlertTriangleIcon,
  Button,
  CarIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  FormField,
  ShieldCheckIcon,
  TextInput,
  WrenchIcon,
} from '../../components/ui/index.ts'
import { useToast } from '../../components/ui/toastStore.ts'
import { useAuth } from './authContextStore.ts'
import { AuthLayout } from './AuthLayout.tsx'
import { SocialAuthButtons } from './SocialAuthButtons.tsx'
import { SupabaseConfigBanner } from './SupabaseConfigBanner.tsx'
import type { SignupRoleOption } from './types.ts'
import {
  getDefaultRouteForRole,
  getPasswordStrength,
  validateRegisterInput,
  type RegisterField,
} from './validation.ts'

export function RegisterPage() {
  const { status, profile, configStatus, register, resendVerification } =
    useAuth()
  const { pushToast } = useToast()
  const navigate = useNavigate()

  const [requestedRole, setRequestedRole] =
    useState<SignupRoleOption>('motorist')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [workshopName, setWorkshopName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [confirmationNotice, setConfirmationNotice] = useState<string | null>(
    null,
  )
  const [resending, setResending] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<RegisterField, string>>
  >({})

  const fullNameId = useId()
  const emailId = useId()
  const phoneId = useId()
  const workshopId = useId()
  const passwordId = useId()
  const confirmId = useId()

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
    return <Navigate replace to={getDefaultRouteForRole(profile)} />
  }

  const strength = getPasswordStrength(password)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    setConfirmationNotice(null)

    const payload = {
      fullName,
      email,
      phone,
      workshopName,
      password,
      confirmPassword,
      requestedRole,
    }

    const errors = validateRegisterInput(payload)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }

    setSubmitting(true)
    const result = await register(payload)
    setSubmitting(false)

    if (!result.ok) {
      if (result.fieldErrors) {
        setFieldErrors(
          result.fieldErrors as Partial<Record<RegisterField, string>>,
        )
      }
      setFormError(result.message)
      return
    }

    if (result.requiresEmailConfirmation) {
      setConfirmationNotice(
        requestedRole === 'mechanic'
          ? 'Confirmation link sent to your email. Once verified, your mechanic application starts in Pending Verification until reviewed by an administrator.'
          : 'Confirmation link sent to your email. Open the link to activate your ROADIX Motorist session.',
      )
      setResendCooldown(60)
      return
    }

    const target = result.profile ? getDefaultRouteForRole(result.profile) : '/app'
    navigate(target, { replace: true })
  }

  async function handleResend() {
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
      title: 'Verification email re-dispatched',
      description: `Check ${email.trim()} for your activation link.`,
      variant: 'success',
    })
  }

  return (
    <AuthLayout
      subtitle="Register as a Motorist or submit a Mechanic onboarding request using social OAuth or email."
      title="Create your ROADIX account"
    >
      <div className="space-y-5">
        <SupabaseConfigBanner configStatus={configStatus} />

        {confirmationNotice && (
          <div
            className="space-y-3 rounded-2xl border border-cat-fuel-border bg-cat-fuel-soft p-4 text-xs font-medium leading-5 text-cat-fuel-ink"
            role="status"
          >
            <div className="flex items-start gap-3">
              <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-bold">Verification email sent</p>
                <p className="mt-1">{confirmationNotice}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pl-7">
              <button
                className="inline-flex cursor-pointer items-center rounded-lg border border-cat-fuel-border bg-white px-3 py-1.5 text-[11px] font-bold text-chassis hover:bg-porcelain disabled:cursor-not-allowed disabled:opacity-60"
                disabled={resending || resendCooldown > 0}
                onClick={() => void handleResend()}
                type="button"
              >
                {resending
                  ? 'Sending…'
                  : resendCooldown > 0
                    ? `Resend in ${resendCooldown}s`
                    : 'Resend verification email'}
              </button>
              <Link
                className="inline-flex items-center rounded-lg bg-chassis px-3 py-1.5 text-[11px] font-bold text-white no-underline hover:bg-chassis-soft"
                to="/login"
              >
                Go to Sign in
              </Link>
            </div>
          </div>
        )}

        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-chassis">
            Account type
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              aria-pressed={requestedRole === 'motorist'}
              className={[
                'flex min-h-14 cursor-pointer items-start gap-3 rounded-2xl border p-3.5 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.985]',
                requestedRole === 'motorist'
                  ? 'border-chassis bg-surface ring-1 ring-chassis'
                  : 'border-border-subtle bg-surface hover:border-border-strong',
              ].join(' ')}
              onClick={() => setRequestedRole('motorist')}
              type="button"
            >
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-crimson-soft text-crimson">
                <CarIcon className="h-4 w-4" />
              </span>
              <span>
                <span className="block font-display text-sm font-bold text-chassis">
                  Motorist
                </span>
                <span className="mt-0.5 block text-xs leading-4 text-ink-muted">
                  Request help &amp; approve quotes
                </span>
              </span>
            </button>

            <button
              aria-pressed={requestedRole === 'mechanic'}
              className={[
                'flex min-h-14 cursor-pointer items-start gap-3 rounded-2xl border p-3.5 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.985]',
                requestedRole === 'mechanic'
                  ? 'border-cat-battery bg-cat-battery-soft/60 ring-1 ring-cat-battery'
                  : 'border-border-subtle bg-surface hover:border-border-strong',
              ].join(' ')}
              onClick={() => setRequestedRole('mechanic')}
              type="button"
            >
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cat-battery-soft text-cat-battery-ink">
                <WrenchIcon className="h-4 w-4" />
              </span>
              <span>
                <span className="block font-display text-sm font-bold text-chassis">
                  Mechanic onboarding
                </span>
                <span className="mt-0.5 block text-xs leading-4 text-ink-muted">
                  Requires admin approval
                </span>
              </span>
            </button>
          </div>

          <p className="flex items-start gap-2 rounded-xl border border-border-subtle bg-porcelain px-3 py-2 text-xs leading-5 text-ink-muted">
            <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-cat-fuel-ink" />
            <span>
              {requestedRole === 'mechanic'
                ? 'Mechanic accounts stay pending until approved by an Operations Administrator. Dispatch stays locked in PostgreSQL.'
                : 'Administrator privileges cannot be self-registered and are strictly provisioned server-side.'}
            </span>
          </p>
        </fieldset>

        <SocialAuthButtons
          intent={requestedRole}
          mode="signup"
          workshopName={workshopName}
        />

        <div className="relative flex items-center py-0.5">
          <div className="flex-grow border-t border-border-subtle" />
          <span className="mx-3 shrink-0 text-xs font-medium text-ink-subtle">
            or register with email
          </span>
          <div className="flex-grow border-t border-border-subtle" />
        </div>

        {formError && (
          <div
            className="flex items-start gap-2.5 rounded-2xl border border-crimson-border bg-crimson-soft p-3.5 text-xs font-medium leading-5 text-crimson-hover"
            role="alert"
          >
            <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form className="space-y-4" noValidate onSubmit={(e) => void handleSubmit(e)}>
          <FormField
            error={fieldErrors.fullName}
            id={fullNameId}
            label="Full name"
            requirement="required"
          >
            <TextInput
              aria-describedby={
                fieldErrors.fullName ? `error-${fullNameId}` : undefined
              }
              aria-invalid={Boolean(fieldErrors.fullName)}
              autoComplete="name"
              hasError={Boolean(fieldErrors.fullName)}
              id={fullNameId}
              name="fullName"
              onChange={(e) => {
                setFullName(e.target.value)
                if (fieldErrors.fullName) {
                  setFieldErrors((prev) => ({ ...prev, fullName: undefined }))
                }
              }}
              placeholder="e.g. Tariqul Islam"
              type="text"
              value={fullName}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              error={fieldErrors.phone}
              id={phoneId}
              label="Phone"
              requirement="optional"
            >
              <TextInput
                aria-describedby={
                  fieldErrors.phone ? `error-${phoneId}` : undefined
                }
                aria-invalid={Boolean(fieldErrors.phone)}
                autoComplete="tel"
                hasError={Boolean(fieldErrors.phone)}
                id={phoneId}
                name="phone"
                onChange={(e) => {
                  setPhone(e.target.value)
                  if (fieldErrors.phone) {
                    setFieldErrors((prev) => ({ ...prev, phone: undefined }))
                  }
                }}
                placeholder="+880 17XX-XXXXXX"
                type="tel"
                value={phone}
              />
            </FormField>
          </div>

          {requestedRole === 'mechanic' && (
            <FormField
              error={fieldErrors.workshopName}
              hint="NID photo uploads remain disabled until data-retention rules are approved."
              id={workshopId}
              label="Workshop or service unit name"
              requirement="required"
            >
              <TextInput
                aria-describedby={
                  fieldErrors.workshopName
                    ? `error-${workshopId}`
                    : `hint-${workshopId}`
                }
                aria-invalid={Boolean(fieldErrors.workshopName)}
                autoComplete="organization"
                hasError={Boolean(fieldErrors.workshopName)}
                id={workshopId}
                name="workshopName"
                onChange={(e) => {
                  setWorkshopName(e.target.value)
                  if (fieldErrors.workshopName) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      workshopName: undefined,
                    }))
                  }
                }}
                placeholder="e.g. Tejgaon Auto Rescue Unit"
                type="text"
                value={workshopName}
              />
            </FormField>
          )}

          <FormField
            error={fieldErrors.password}
            hint="At least 8 characters including a letter and a number."
            id={passwordId}
            label="Password"
            requirement="required"
          >
            <div className="space-y-2">
              <div className="relative">
                <TextInput
                  aria-describedby={
                    fieldErrors.password
                      ? `error-${passwordId}`
                      : `hint-${passwordId}`
                  }
                  aria-invalid={Boolean(fieldErrors.password)}
                  autoComplete="new-password"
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
                  placeholder="Create a strong password"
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

              {password.length > 0 && (
                <div className="space-y-2 rounded-xl border border-border-subtle bg-porcelain p-2.5 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink-muted">
                      Password strength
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
                  <ul className="grid grid-cols-3 gap-1.5 pt-0.5 text-[10px]">
                    <li
                      className={
                        strength.checks.minLength
                          ? 'font-semibold text-cat-fuel-ink'
                          : 'text-ink-subtle'
                      }
                    >
                      {strength.checks.minLength ? '✓' : '○'} 8+ chars
                    </li>
                    <li
                      className={
                        strength.checks.hasLetter
                          ? 'font-semibold text-cat-fuel-ink'
                          : 'text-ink-subtle'
                      }
                    >
                      {strength.checks.hasLetter ? '✓' : '○'} 1 letter
                    </li>
                    <li
                      className={
                        strength.checks.hasNumber
                          ? 'font-semibold text-cat-fuel-ink'
                          : 'text-ink-subtle'
                      }
                    >
                      {strength.checks.hasNumber ? '✓' : '○'} 1 number
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </FormField>

          <FormField
            error={fieldErrors.confirmPassword}
            id={confirmId}
            label="Confirm password"
            requirement="required"
          >
            <div className="relative">
              <TextInput
                aria-describedby={
                  fieldErrors.confirmPassword ? `error-${confirmId}` : undefined
                }
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                autoComplete="new-password"
                className="pr-12"
                hasError={Boolean(fieldErrors.confirmPassword)}
                id={confirmId}
                name="confirmPassword"
                onChange={(e) => {
                  setConfirmPassword(e.target.value)
                  if (fieldErrors.confirmPassword) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      confirmPassword: undefined,
                    }))
                  }
                }}
                placeholder="Re-enter your password"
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
                onClick={() => setShowConfirmPassword((visible) => !visible)}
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
            {submitting
              ? 'Creating account…'
              : requestedRole === 'mechanic'
                ? 'Submit mechanic onboarding account'
                : 'Create motorist account'}
          </Button>
        </form>

        <div className="border-t border-border-subtle pt-5 text-sm text-ink-muted">
          <p>
            Already have an account?{' '}
            <Link
              className="font-semibold text-chassis underline decoration-border-strong hover:text-crimson"
              to="/login"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  )
}
