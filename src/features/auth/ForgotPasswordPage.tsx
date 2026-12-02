import { useEffect, useId, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import {
  AlertTriangleIcon,
  Button,
  CheckIcon,
  FormField,
  TextInput,
} from '../../components/ui/index.ts'
import { useAuth } from './authContextStore.ts'
import { AuthLayout } from './AuthLayout.tsx'
import { validateForgotPasswordInput } from './validation.ts'

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const emailId = useId()

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => {
      window.clearInterval(timer)
    }
  }, [cooldown])

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (cooldown > 0) return
    setError(null)
    setSent(false)
    const validationErr = validateForgotPasswordInput(email)
    if (validationErr) {
      setError(validationErr)
      return
    }
    setSubmitting(true)
    const result = await requestPasswordReset(email)
    setSubmitting(false)
    if (!result.ok) {
      setError(result.message)
      return
    }
    setSent(true)
    setCooldown(60)
  }

  return (
    <AuthLayout
      subtitle="Enter your ROADIX account email and we will send a recovery link."
      title="Reset your password"
    >
      <div className="space-y-5">
        {sent && (
          <div
            className="flex items-start gap-2.5 rounded-2xl border border-cat-fuel-border bg-cat-fuel-soft p-4 text-xs font-medium leading-5 text-cat-fuel-ink"
            role="status"
          >
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              If an account exists for <strong>{email.trim()}</strong>, a
              password recovery email has been dispatched.
            </span>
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

        <form className="space-y-4" noValidate onSubmit={(e) => void handleSubmit(e)}>
          <FormField
            error={error ?? undefined}
            id={emailId}
            label="Email address"
            requirement="required"
          >
            <TextInput
              aria-invalid={Boolean(error)}
              autoComplete="email"
              hasError={Boolean(error)}
              id={emailId}
              name="email"
              onChange={(e) => {
                setEmail(e.target.value)
                setError(null)
              }}
              placeholder="name@example.com"
              type="email"
              value={email}
            />
          </FormField>

          <Button
            className="w-full"
            disabled={cooldown > 0}
            loading={submitting}
            size="lg"
            type="submit"
            variant="primary"
          >
            {cooldown > 0
              ? `Resend available in ${cooldown}s`
              : 'Send password reset link'}
          </Button>
        </form>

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
