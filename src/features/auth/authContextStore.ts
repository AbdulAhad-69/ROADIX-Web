import type { User } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'
import type { SupabaseConfigStatus } from '../../lib/supabase/client.ts'
import type {
  AuthActionResult,
  AuthProviderAvailability,
  AuthStatus,
  OAuthProvider,
  RegisterInput,
  SignInInput,
  SignupRoleOption,
  UserProfile,
} from './types.ts'

export interface AuthContextValue {
  status: AuthStatus
  user: User | null
  profile: UserProfile | null
  configStatus: SupabaseConfigStatus
  providerAvailability: AuthProviderAvailability
  isRecoverySession: boolean
  sessionExpired: boolean
  error: string | null
  clearSessionExpired: () => void
  refreshProviderAvailability: () => Promise<AuthProviderAvailability>
  signIn: (input: SignInInput) => Promise<AuthActionResult>
  signInWithOAuth: (
    provider: OAuthProvider,
    options?: {
      redirectPath?: string | null
      intent?: SignupRoleOption
      workshopName?: string | null
    },
  ) => Promise<
    | { ok: true }
    | {
        ok: false
        code: 'not_configured' | 'provider_disabled' | 'auth_error'
        message: string
      }
  >
  register: (input: RegisterInput) => Promise<AuthActionResult>
  resendVerification: (
    email: string,
  ) => Promise<{ ok: true } | { ok: false; message: string }>
  requestPasswordReset: (
    email: string,
  ) => Promise<{ ok: true } | { ok: false; message: string }>
  updatePassword: (input: {
    password: string
    confirmPassword: string
  }) => Promise<
    | { ok: true }
    | { ok: false; message: string; fieldErrors?: Record<string, string> }
  >
  submitMechanicOnboarding: (workshopName: string) => Promise<void>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<UserProfile | null>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.')
  }
  return ctx
}
