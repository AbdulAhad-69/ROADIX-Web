import type {
  AppRole,
  OAuthProvider,
  RegisterInput,
  SignInInput,
  SignupRoleOption,
  UserProfile,
} from './types.ts'

export type SignInField = 'email' | 'password'
export type RegisterField =
  | 'fullName'
  | 'email'
  | 'phone'
  | 'workshopName'
  | 'password'
  | 'confirmPassword'
  | 'requestedRole'

export type ResetPasswordField = 'password' | 'confirmPassword'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim())
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4
  label: string
  checks: {
    minLength: boolean
    hasLetter: boolean
    hasNumber: boolean
    hasExtra: boolean
  }
}

export function getPasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasLetter: /[A-Za-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasExtra: password.length >= 12 || /[^A-Za-z0-9]/.test(password),
  }

  if (!password) {
    return { score: 0, label: 'Enter a password', checks }
  }

  const rawCount =
    Number(checks.minLength) +
    Number(checks.hasLetter) +
    Number(checks.hasNumber) +
    Number(checks.hasExtra)

  const score = Math.min(4, Math.max(1, rawCount)) as 1 | 2 | 3 | 4
  const labels: Record<1 | 2 | 3 | 4, string> = {
    1: 'Weak',
    2: 'Fair',
    3: 'Strong',
    4: 'Very strong',
  }

  return { score, label: labels[score], checks }
}

export function validateSignInInput(
  input: SignInInput,
): Partial<Record<SignInField, string>> {
  const errors: Partial<Record<SignInField, string>> = {}

  if (!input.email.trim()) {
    errors.email = 'Enter the email address for your ROADIX Web account.'
  } else if (!isValidEmail(input.email)) {
    errors.email = 'Enter a valid email address (for example, name@example.com).'
  }

  if (!input.password) {
    errors.password = 'Enter your password to sign in.'
  }

  return errors
}

export function validateForgotPasswordInput(email: string): string | null {
  if (!email.trim()) {
    return 'Enter the email address associated with your ROADIX account.'
  }
  if (!isValidEmail(email)) {
    return 'Enter a valid email address.'
  }
  return null
}

export function validateResetPasswordInput(input: {
  password: string
  confirmPassword: string
}): Partial<Record<ResetPasswordField, string>> {
  const errors: Partial<Record<ResetPasswordField, string>> = {}

  if (input.password.length < 8) {
    errors.password = 'Use a password of at least 8 characters.'
  } else if (!/[A-Za-z]/.test(input.password) || !/\d/.test(input.password)) {
    errors.password = 'Include at least one letter and one number.'
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = 'Confirm your new password.'
  } else if (input.confirmPassword !== input.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}

export function isAllowedSignupRole(role: string): role is SignupRoleOption {
  return role === 'motorist' || role === 'mechanic'
}

export function isSupportedOAuthProvider(value: string): value is OAuthProvider {
  return value === 'google' || value === 'github' || value === 'facebook'
}

export function validateRegisterInput(
  input: RegisterInput,
): Partial<Record<RegisterField, string>> {
  const errors: Partial<Record<RegisterField, string>> = {}

  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Enter your full name (at least 2 characters).'
  }

  if (!input.email.trim()) {
    errors.email = 'Enter an email address for account sign-in.'
  } else if (!isValidEmail(input.email)) {
    errors.email = 'Enter a valid email address.'
  }

  const trimmedPhone = input.phone.trim()
  if (trimmedPhone && trimmedPhone.replace(/[^0-9+]/g, '').length < 7) {
    errors.phone = 'Enter a valid phone number or leave this field blank.'
  }

  if (!isAllowedSignupRole(input.requestedRole)) {
    errors.requestedRole =
      'Self-registration supports Motorist accounts or Mechanic onboarding requests only.'
  } else if (
    input.requestedRole === 'mechanic' &&
    input.workshopName.trim().length < 2
  ) {
    errors.workshopName =
      'Enter your workshop, garage, or mobile service unit name.'
  }

  if (input.password.length < 8) {
    errors.password = 'Use a password of at least 8 characters.'
  } else if (!/[A-Za-z]/.test(input.password) || !/\d/.test(input.password)) {
    errors.password = 'Include at least one letter and one number in your password.'
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = 'Confirm your password before continuing.'
  } else if (input.confirmPassword !== input.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}

export interface ParsedOAuthCallback {
  code: string | null
  tokenHash: string | null
  type: string | null
  accessToken: string | null
  refreshToken: string | null
  error: string | null
  errorDescription: string | null
  hasImplicitTokens: boolean
}

export function parseOAuthCallbackParams(
  search: string,
  hash: string,
): ParsedOAuthCallback {
  const searchParams = new URLSearchParams(
    search.startsWith('?') ? search.slice(1) : search,
  )
  const hashParams = new URLSearchParams(
    hash.startsWith('#') ? hash.slice(1) : hash,
  )

  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') ?? hashParams.get('type')
  const accessToken = hashParams.get('access_token')
  const refreshToken = hashParams.get('refresh_token')
  const error =
    searchParams.get('error') ??
    hashParams.get('error') ??
    searchParams.get('error_code') ??
    hashParams.get('error_code')
  const errorDescription =
    searchParams.get('error_description') ??
    hashParams.get('error_description')

  return {
    code: code?.trim() || null,
    tokenHash: tokenHash?.trim() || null,
    type: type?.trim() || null,
    accessToken: accessToken?.trim() || null,
    refreshToken: refreshToken?.trim() || null,
    error: error?.trim() || null,
    errorDescription: errorDescription?.trim() || null,
    hasImplicitTokens: Boolean(accessToken || refreshToken),
  }
}

export function isPendingOrRejectedMechanicCandidate(
  profile: Pick<UserProfile, 'role' | 'requestedRole' | 'mechanicProfile'> | null,
): boolean {
  if (!profile) {
    return false
  }
  return (
    profile.role === 'motorist' &&
    profile.requestedRole === 'mechanic' &&
    profile.mechanicProfile !== null
  )
}

export function getDefaultRouteForRole(
  profile: Pick<UserProfile, 'role' | 'requestedRole' | 'mechanicProfile'>,
): string {
  if (profile.role === 'admin') {
    return '/app/admin'
  }
  if (profile.role === 'mechanic') {
    return '/app/mechanic'
  }
  if (isPendingOrRejectedMechanicCandidate(profile)) {
    return '/app/mechanic'
  }
  return '/app/motorist'
}

export function canAccessWorkspace(
  profile: Pick<UserProfile, 'role' | 'requestedRole' | 'mechanicProfile'> | null,
  allowedRoles: readonly AppRole[],
): boolean {
  if (!profile) {
    return false
  }

  if (allowedRoles.includes(profile.role)) {
    return true
  }

  if (
    allowedRoles.includes('mechanic') &&
    isPendingOrRejectedMechanicCandidate(profile)
  ) {
    return true
  }

  return false
}

export function canAccessRedirectTarget(
  profile: Pick<UserProfile, 'role' | 'requestedRole' | 'mechanicProfile'>,
  path: string | null,
): boolean {
  if (!path) return false
  if (path.startsWith('/app/admin')) {
    return canAccessWorkspace(profile, ['admin'])
  }
  if (path.startsWith('/app/mechanic')) {
    return canAccessWorkspace(profile, ['mechanic'])
  }
  if (path.startsWith('/app/motorist')) {
    return canAccessWorkspace(profile, ['motorist'])
  }
  return path.startsWith('/app')
}

export function canMechanicOperateDispatch(
  profile: Pick<UserProfile, 'role' | 'mechanicProfile'> | null,
): boolean {
  if (!profile) {
    return false
  }
  return (
    profile.role === 'mechanic' &&
    profile.mechanicProfile?.verificationStatus === 'verified'
  )
}

export function sanitizeRedirectPath(raw: string | null): string | null {
  if (!raw) {
    return null
  }
  const trimmed = raw.trim()
  if (!trimmed.startsWith('/app')) {
    return null
  }
  if (trimmed.startsWith('//') || trimmed.includes('://')) {
    return null
  }
  return trimmed
}

export function isDuplicateSignUpUser(
  user: { identities?: unknown[] | null } | null | undefined,
): boolean {
  return Boolean(
    user && Array.isArray(user.identities) && user.identities.length === 0,
  )
}

export function mapAuthErrorMessage(rawMessage: string): string {
  const lower = rawMessage.toLowerCase()
  if (
    lower.includes('email rate limit') ||
    lower.includes('over_email_send_rate_limit')
  ) {
    return 'Email confirmation rate limit reached on Supabase built-in SMTP (2 emails/hour). Disable "Confirm email" in Supabase Auth Providers for testing or connect custom SMTP.'
  }
  if (
    lower.includes('over_request_rate_limit') ||
    lower.includes('too many requests') ||
    lower.includes('429')
  ) {
    return 'Too many authentication attempts right now. Wait a moment and try again.'
  }
  if (
    lower.includes('email_address_invalid') ||
    (lower.includes('email address') && lower.includes('invalid'))
  ) {
    return 'Supabase rejected this email address format or domain. Use a standard, valid email address.'
  }
  if (
    lower.includes('weak_password') ||
    lower.includes('password should be at least')
  ) {
    return 'Password does not meet security requirements. Use at least 8 characters with letters and numbers.'
  }
  if (
    lower.includes('signup_disabled') ||
    lower.includes('signups not allowed')
  ) {
    return 'New account registrations are currently disabled in the ROADIX-Web Supabase Auth settings.'
  }
  if (lower.includes('otp_expired') || lower.includes('token has expired')) {
    return 'This verification or recovery link has expired. Request a new link and try again.'
  }
  if (lower.includes('user_banned')) {
    return 'This account is currently suspended. Contact ROADIX operations support.'
  }
  if (lower.includes('invalid_grant')) {
    return 'This authorization code is invalid or already used. Please try signing in again.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Your email address is not confirmed yet. Check your inbox or click "Resend confirmation email" below.'
  }
  if (lower.includes('invalid login credentials')) {
    return 'Email or password is incorrect. Check your credentials or use "Forgot password?" to reset.'
  }
  if (lower.includes('user already registered')) {
    return 'An account with this email already exists. Sign in or reset your password instead.'
  }
  if (
    lower.includes('provider is not enabled') ||
    lower.includes('unsupported provider')
  ) {
    return 'This OAuth provider is currently disabled in the ROADIX-Web Supabase Dashboard.'
  }
  if (lower.includes('access_denied')) {
    return 'Authorization was cancelled at the identity provider before signing in.'
  }
  if (lower.includes('identity_already_exists')) {
    return 'This social account is already linked to another ROADIX user.'
  }
  if (
    lower.includes('same_password') ||
    lower.includes('different from the old password')
  ) {
    return 'Choose a new password that differs from your current password.'
  }
  if (
    lower.includes('session_not_found') ||
    lower.includes('refresh_token_not_found')
  ) {
    return 'Your session has expired. Please sign in again.'
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Network error reaching authentication server. Check your connection and retry.'
  }
  return rawMessage
}

export function getRoleDisplayLabel(
  profile: Pick<UserProfile, 'role' | 'requestedRole' | 'mechanicProfile'>,
): string {
  if (profile.role === 'admin') {
    return 'Operations Admin'
  }
  if (profile.role === 'mechanic') {
    return profile.mechanicProfile?.verificationStatus === 'verified'
      ? 'Verified Mechanic'
      : 'Mechanic Account'
  }
  if (isPendingOrRejectedMechanicCandidate(profile)) {
    const status = profile.mechanicProfile?.verificationStatus
    return status === 'rejected'
      ? 'Mechanic Application Rejected'
      : 'Mechanic Verification Pending'
  }
  return 'Motorist'
}
