import type { User } from '@supabase/supabase-js'

export type AppRole = 'motorist' | 'mechanic' | 'admin'

export type SignupRoleOption = 'motorist' | 'mechanic'

export type OAuthProvider = 'google' | 'github' | 'facebook'

export type MechanicVerificationStatus = 'pending' | 'verified' | 'rejected'

export interface MechanicProfileRecord {
  id: string
  userId: string
  workshopName: string | null
  vehicleSpecializations: string[]
  serviceCategories: string[]
  verificationStatus: MechanicVerificationStatus
  isOnline: boolean
  reviewedAt: string | null
  rejectionReason: string | null
}

export interface UserProfile {
  id: string
  email: string | null
  fullName: string
  phone: string | null
  avatarUrl: string | null
  role: AppRole
  requestedRole: SignupRoleOption
  mechanicProfile: MechanicProfileRecord | null
  createdAt: string
}

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export interface AuthProviderAvailability {
  loaded: boolean
  email: boolean
  google: boolean
  github: boolean
  facebook: boolean
  mailerAutoconfirm: boolean
}

export interface SignInInput {
  email: string
  password: string
}

export interface RegisterInput {
  fullName: string
  email: string
  phone: string
  password: string
  confirmPassword: string
  requestedRole: string
  workshopName: string
}

export type AuthActionResult =
  | {
      ok: true
      requiresEmailConfirmation: boolean
      user?: User | null
      profile: UserProfile | null
    }
  | {
      ok: false
      code:
        | 'not_configured'
        | 'validation'
        | 'auth_error'
        | 'profile_error'
        | 'provider_disabled'
      message: string
      fieldErrors?: Record<string, string>
    }
