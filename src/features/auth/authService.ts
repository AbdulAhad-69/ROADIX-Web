import type { EmailOtpType, Session, User } from '@supabase/supabase-js'
import {
  getSupabaseClient,
  isSupabaseConfigured,
} from '../../lib/supabase/client.ts'
import type {
  AppRole,
  AuthActionResult,
  AuthProviderAvailability,
  MechanicProfileRecord,
  MechanicVerificationStatus,
  OAuthProvider,
  RegisterInput,
  SignInInput,
  SignupRoleOption,
  UserProfile,
} from './types.ts'
import {
  isAllowedSignupRole,
  sanitizeRedirectPath,
  validateForgotPasswordInput,
  validateRegisterInput,
  validateResetPasswordInput,
  validateSignInInput,
  type ParsedOAuthCallback,
} from './validation.ts'

const OAUTH_HANDOFF_KEY = 'roadix_oauth_handoff'
const SETTINGS_CACHE_TTL_MS = 15_000

let cachedAvailability: AuthProviderAvailability | null = null
let cachedAvailabilityAt = 0
let inFlightAvailability: Promise<AuthProviderAvailability> | null = null

export interface OAuthHandoffIntent {
  redirectPath: string | null
  intent: SignupRoleOption
  workshopName: string | null
}

interface ProfileRow {
  id: string
  email: string | null
  full_name: string
  phone: string | null
  avatar_url: string | null
  role: AppRole
  requested_role: SignupRoleOption
  created_at: string
}

interface MechanicProfileRow {
  id: string
  user_id: string
  workshop_name: string | null
  vehicle_specializations: string[] | null
  service_categories: string[] | null
  verification_status: MechanicVerificationStatus
  is_online: boolean
  reviewed_at: string | null
  rejection_reason: string | null
}

function mapMechanicProfile(row: MechanicProfileRow): MechanicProfileRecord {
  return {
    id: row.id,
    userId: row.user_id,
    workshopName: row.workshop_name,
    vehicleSpecializations: row.vehicle_specializations ?? [],
    serviceCategories: row.service_categories ?? [],
    verificationStatus: row.verification_status,
    isOnline: Boolean(row.is_online),
    reviewedAt: row.reviewed_at,
    rejectionReason: row.rejection_reason,
  }
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function mapAuthErrorMessage(rawMessage: string): string {
  const lower = rawMessage.toLowerCase()
  if (lower.includes('email rate limit') || lower.includes('over_email_send_rate_limit')) {
    return 'Email confirmation rate limit reached on Supabase built-in SMTP (2 emails/hour). Disable "Confirm email" in Supabase Auth Providers for testing or connect custom SMTP.'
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
  if (lower.includes('provider is not enabled') || lower.includes('unsupported provider')) {
    return 'This OAuth provider is currently disabled in the ROADIX-Web Supabase Dashboard.'
  }
  if (lower.includes('access_denied')) {
    return 'Authorization was cancelled at the identity provider before signing in.'
  }
  if (lower.includes('identity_already_exists')) {
    return 'This social account is already linked to another ROADIX user.'
  }
  if (lower.includes('same_password') || lower.includes('different from the old password')) {
    return 'Choose a new password that differs from your current password.'
  }
  if (lower.includes('session_not_found') || lower.includes('refresh_token_not_found')) {
    return 'Your session has expired. Please sign in again.'
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Network error reaching authentication server. Check your connection and retry.'
  }
  return rawMessage
}

export function saveOAuthHandoffIntent(handoff: OAuthHandoffIntent): void {
  try {
    window.sessionStorage.setItem(OAUTH_HANDOFF_KEY, JSON.stringify(handoff))
  } catch {
    // Ignore storage quota or private browsing failures
  }
}

export function consumeOAuthHandoffIntent(): OAuthHandoffIntent | null {
  try {
    const raw = window.sessionStorage.getItem(OAUTH_HANDOFF_KEY)
    if (!raw) return null
    window.sessionStorage.removeItem(OAUTH_HANDOFF_KEY)
    const parsed = JSON.parse(raw) as Partial<OAuthHandoffIntent>
    return {
      redirectPath: sanitizeRedirectPath(parsed.redirectPath ?? null),
      intent: parsed.intent === 'mechanic' ? 'mechanic' : 'motorist',
      workshopName: parsed.workshopName?.trim() || null,
    }
  } catch {
    return null
  }
}

export async function fetchAuthProviderAvailability(
  forceRefresh = false,
): Promise<AuthProviderAvailability> {
  const now = Date.now()
  if (
    !forceRefresh &&
    cachedAvailability &&
    now - cachedAvailabilityAt < SETTINGS_CACHE_TTL_MS
  ) {
    return cachedAvailability
  }

  if (!forceRefresh && inFlightAvailability) {
    return inFlightAvailability
  }

  const fallback: AuthProviderAvailability = {
    loaded: false,
    email: true,
    google: false,
    github: false,
    facebook: false,
    mailerAutoconfirm: false,
  }

  const url =
    typeof import.meta.env.VITE_SUPABASE_URL === 'string'
      ? import.meta.env.VITE_SUPABASE_URL.trim().replace(/\/+$/, '')
      : ''
  const key =
    typeof import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY === 'string'
      ? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY.trim()
      : ''

  if (!url || !key) {
    return fallback
  }

  inFlightAvailability = (async () => {
    try {
      const res = await fetch(`${url}/auth/v1/settings`, {
        headers: { apikey: key },
      })
      if (!res.ok) {
        return fallback
      }
      const json = (await res.json()) as {
        external?: Record<string, boolean>
        mailer_autoconfirm?: boolean
      }
      const ext = json.external ?? {}
      const resolved: AuthProviderAvailability = {
        loaded: true,
        email: ext.email !== false,
        google: Boolean(ext.google),
        github: Boolean(ext.github),
        facebook: Boolean(ext.facebook),
        mailerAutoconfirm: Boolean(json.mailer_autoconfirm),
      }
      cachedAvailability = resolved
      cachedAvailabilityAt = Date.now()
      return resolved
    } catch {
      return fallback
    } finally {
      inFlightAvailability = null
    }
  })()

  return inFlightAvailability
}

async function selectProfileRow(userId: string): Promise<{
  row: ProfileRow | null
  errorMessage: string | null
}> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, email, full_name, phone, avatar_url, role, requested_role, created_at',
    )
    .eq('id', userId)
    .maybeSingle<ProfileRow>()

  return {
    row: data ?? null,
    errorMessage: error?.message ?? null,
  }
}

export async function fetchUserProfile(
  userId: string,
  fallbackEmail?: string | null,
): Promise<UserProfile> {
  const supabase = getSupabaseClient()

  let profileRow: ProfileRow | null = null
  let lastError: string | null = null
  let attemptedSelfHeal = false

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const res = await selectProfileRow(userId)
    if (res.row) {
      profileRow = res.row
      break
    }
    if (res.errorMessage) {
      lastError = res.errorMessage
    }

    if (!attemptedSelfHeal) {
      attemptedSelfHeal = true
      const { error: healError } = await supabase.rpc('ensure_user_profile')
      if (healError) {
        lastError = healError.message
      } else {
        const afterHeal = await selectProfileRow(userId)
        if (afterHeal.row) {
          profileRow = afterHeal.row
          break
        }
      }
    }

    if (attempt < 2) {
      await waitMs(150 * (attempt + 1))
    }
  }

  if (!profileRow) {
    throw new Error(
      lastError ??
        'Account profile could not be loaded from ROADIX Web database.',
    )
  }

  let mechanicProfile: MechanicProfileRecord | null = null
  if (
    profileRow.role === 'mechanic' ||
    profileRow.requested_role === 'mechanic'
  ) {
    const { data: mechRow, error: mechError } = await supabase
      .from('mechanic_profiles')
      .select(
        'id, user_id, workshop_name, vehicle_specializations, service_categories, verification_status, is_online, reviewed_at, rejection_reason',
      )
      .eq('user_id', userId)
      .maybeSingle<MechanicProfileRow>()

    if (mechError) {
      throw new Error(mechError.message)
    }
    if (mechRow) {
      mechanicProfile = mapMechanicProfile(mechRow)
    }
  }

  return {
    id: profileRow.id,
    email: profileRow.email ?? fallbackEmail ?? null,
    fullName: profileRow.full_name,
    phone: profileRow.phone,
    avatarUrl: profileRow.avatar_url ?? null,
    role: profileRow.role,
    requestedRole: profileRow.requested_role,
    mechanicProfile,
    createdAt: profileRow.created_at,
  }
}

export async function signInWithPassword(
  input: SignInInput,
): Promise<AuthActionResult> {
  const fieldErrors = validateSignInInput(input)
  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      code: 'validation',
      message: 'Please correct the highlighted sign-in fields.',
      fieldErrors,
    }
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      code: 'not_configured',
      message:
        'Sign-in requires an active ROADIX Web Supabase project in .env.local (VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY).',
    }
  }

  const supabase = getSupabaseClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email: input.email.trim(),
    password: input.password,
  })

  if (error || !data.user) {
    return {
      ok: false,
      code: 'auth_error',
      message: mapAuthErrorMessage(
        error?.message ?? 'Unable to sign in with those credentials.',
      ),
    }
  }

  try {
    const profile = await fetchUserProfile(data.user.id, data.user.email)
    return {
      ok: true,
      requiresEmailConfirmation: false,
      user: data.user,
      profile,
    }
  } catch (err) {
    return {
      ok: false,
      code: 'profile_error',
      message:
        err instanceof Error
          ? err.message
          : 'Signed in, but the user profile record is missing or inaccessible.',
    }
  }
}

export async function signInWithOAuthProvider(
  provider: OAuthProvider,
  options?: {
    redirectPath?: string | null
    intent?: SignupRoleOption
    workshopName?: string | null
  },
): Promise<
  | { ok: true }
  | { ok: false; code: 'not_configured' | 'provider_disabled' | 'auth_error'; message: string }
> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      code: 'not_configured',
      message:
        'Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local before using social authentication.',
    }
  }

  saveOAuthHandoffIntent({
    redirectPath: sanitizeRedirectPath(options?.redirectPath ?? null),
    intent: options?.intent === 'mechanic' ? 'mechanic' : 'motorist',
    workshopName: options?.workshopName?.trim() || null,
  })

  const supabase = getSupabaseClient()
  const scopes =
    provider === 'github'
      ? 'read:user user:email'
      : provider === 'facebook'
        ? 'email,public_profile'
        : undefined

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      scopes,
      queryParams:
        provider === 'google'
          ? { access_type: 'offline', prompt: 'select_account' }
          : undefined,
    },
  })

  if (error) {
    return {
      ok: false,
      code: 'auth_error',
      message: mapAuthErrorMessage(error.message),
    }
  }

  if (!data?.url) {
    return {
      ok: false,
      code: 'auth_error',
      message: `Unable to initiate ${provider} sign-in redirect.`,
    }
  }

  return { ok: true }
}

export async function registerAccount(
  input: RegisterInput,
): Promise<AuthActionResult> {
  const fieldErrors = validateRegisterInput(input)
  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      code: 'validation',
      message: 'Please correct the highlighted registration fields.',
      fieldErrors,
    }
  }

  if (!isAllowedSignupRole(input.requestedRole)) {
    return {
      ok: false,
      code: 'validation',
      message:
        'Client registration can only create Motorist accounts or Mechanic onboarding requests.',
      fieldErrors: {
        requestedRole: 'Select either Motorist or Mechanic onboarding.',
      },
    }
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      code: 'not_configured',
      message:
        'Account creation requires an active ROADIX Web Supabase project in .env.local (VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY).',
    }
  }

  const supabase = getSupabaseClient()
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback`,
      data: {
        full_name: input.fullName.trim(),
        phone: input.phone.trim() || null,
        requested_role: input.requestedRole,
        workshop_name:
          input.requestedRole === 'mechanic'
            ? input.workshopName.trim()
            : null,
      },
    },
  })

  if (error) {
    return {
      ok: false,
      code: 'auth_error',
      message: mapAuthErrorMessage(error.message),
    }
  }

  if (!data.session || !data.user) {
    return {
      ok: true,
      requiresEmailConfirmation: true,
      user: data.user ?? null,
      profile: null,
    }
  }

  try {
    const profile = await fetchUserProfile(data.user.id, data.user.email)
    return {
      ok: true,
      requiresEmailConfirmation: false,
      user: data.user,
      profile,
    }
  } catch (err) {
    return {
      ok: false,
      code: 'profile_error',
      message:
        err instanceof Error
          ? err.message
          : 'Account created, but profile initialization failed.',
    }
  }
}

export async function resendConfirmationEmail(
  email: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const errMsg = validateForgotPasswordInput(email)
  if (errMsg) {
    return { ok: false, message: errMsg }
  }
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message: 'Configure Supabase environment variables first.',
    }
  }

  const supabase = getSupabaseClient()
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: email.trim(),
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  })

  if (error) {
    return { ok: false, message: mapAuthErrorMessage(error.message) }
  }
  return { ok: true }
}

export async function requestPasswordReset(
  email: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const errMsg = validateForgotPasswordInput(email)
  if (errMsg) {
    return { ok: false, message: errMsg }
  }
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message: 'Configure Supabase environment variables first.',
    }
  }
  const supabase = getSupabaseClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) {
    return { ok: false, message: mapAuthErrorMessage(error.message) }
  }
  return { ok: true }
}

export async function updateAccountPassword(input: {
  password: string
  confirmPassword: string
}): Promise<
  { ok: true } | { ok: false; message: string; fieldErrors?: Record<string, string> }
> {
  const fieldErrors = validateResetPasswordInput(input)
  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      message: 'Please fix the password fields below.',
      fieldErrors,
    }
  }
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message: 'Configure Supabase environment variables first.',
    }
  }
  const supabase = getSupabaseClient()
  const { error } = await supabase.auth.updateUser({ password: input.password })
  if (error) {
    return { ok: false, message: mapAuthErrorMessage(error.message) }
  }
  return { ok: true }
}

export async function submitMechanicOnboarding(
  workshopName: string,
): Promise<void> {
  const trimmed = workshopName.trim()
  if (trimmed.length < 2) {
    throw new Error('Enter a workshop or unit name of at least 2 characters.')
  }
  const supabase = getSupabaseClient()
  const { error } = await supabase.rpc('submit_mechanic_onboarding', {
    p_workshop_name: trimmed,
  })
  if (error) {
    throw new Error(error.message)
  }
}

export async function completeAuthCallback(
  parsed: ParsedOAuthCallback,
): Promise<{ type: string | null }> {
  if (!isSupabaseConfigured()) {
    return { type: parsed.type }
  }

  const supabase = getSupabaseClient()

  if (parsed.code) {
    const { error } = await supabase.auth.exchangeCodeForSession(parsed.code)
    if (error) {
      throw new Error(mapAuthErrorMessage(error.message))
    }
  } else if (parsed.tokenHash && parsed.type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: parsed.tokenHash,
      type: parsed.type as EmailOtpType,
    })
    if (error) {
      throw new Error(mapAuthErrorMessage(error.message))
    }
  } else if (parsed.accessToken && parsed.refreshToken) {
    const { error } = await supabase.auth.setSession({
      access_token: parsed.accessToken,
      refresh_token: parsed.refreshToken,
    })
    if (error) {
      throw new Error(mapAuthErrorMessage(error.message))
    }
  }

  // Strip sensitive OAuth / OTP parameters from the browser address bar
  try {
    const cleanUrl = new URL(window.location.href)
    cleanUrl.searchParams.delete('code')
    cleanUrl.searchParams.delete('token_hash')
    cleanUrl.searchParams.delete('error')
    cleanUrl.searchParams.delete('error_description')
    cleanUrl.searchParams.delete('error_code')
    if (cleanUrl.hash.includes('access_token') || cleanUrl.hash.includes('refresh_token')) {
      cleanUrl.hash = ''
    }
    window.history.replaceState(window.history.state, '', cleanUrl.toString())
  } catch {
    // Non-browser environment guard
  }

  return { type: parsed.type }
}

export async function signOutAccount(): Promise<void> {
  if (!isSupabaseConfigured()) {
    return
  }
  const supabase = getSupabaseClient()
  const { error } = await supabase.auth.signOut()
  if (error) {
    // Ensure local tokens still clear if remote session already expired
    await supabase.auth.signOut({ scope: 'local' })
  }
}

export async function getInitialAuthSession(): Promise<{
  session: Session | null
  user: User | null
  sessionExpired: boolean
}> {
  if (!isSupabaseConfigured()) {
    return { session: null, user: null, sessionExpired: false }
  }
  const supabase = getSupabaseClient()
  const { data, error } = await supabase.auth.getSession()
  if (error) {
    throw new Error(mapAuthErrorMessage(error.message))
  }

  if (!data.session) {
    return { session: null, user: null, sessionExpired: false }
  }

  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError) {
    const lower = userError.message.toLowerCase()
    const isAuthRejection =
      userError.status === 401 ||
      userError.status === 403 ||
      lower.includes('jwt') ||
      lower.includes('session') ||
      lower.includes('refresh_token') ||
      lower.includes('does not exist')

    if (isAuthRejection) {
      await supabase.auth.signOut({ scope: 'local' })
      return { session: null, user: null, sessionExpired: true }
    }

    // Transient network failure: retain cached session object gracefully
    return {
      session: data.session,
      user: data.session.user,
      sessionExpired: false,
    }
  }

  return {
    session: data.session,
    user: userData.user ?? data.session.user,
    sessionExpired: false,
  }
}
