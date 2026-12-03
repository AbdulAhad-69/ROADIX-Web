import type { User } from '@supabase/supabase-js'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  getSupabaseClient,
  getSupabaseConfigStatus,
} from '../../lib/supabase/client.ts'
import { AuthContext, type AuthContextValue } from './authContextStore.ts'
import {
  fetchAuthProviderAvailability,
  fetchUserProfile,
  getInitialAuthSession,
  registerAccount,
  requestPasswordReset as requestPasswordResetService,
  resendConfirmationEmail,
  signInWithOAuthProvider,
  signInWithPassword,
  signOutAccount,
  submitMechanicOnboarding as submitMechanicOnboardingService,
  updateAccountPassword,
} from './authService.ts'
import type {
  AuthProviderAvailability,
  AuthStatus,
  OAuthProvider,
  RegisterInput,
  SignInInput,
  SignupRoleOption,
  UserProfile,
} from './types.ts'

const INITIAL_PROVIDER_AVAILABILITY: AuthProviderAvailability = {
  loaded: false,
  email: true,
  google: false,
  github: false,
  facebook: false,
  mailerAutoconfirm: false,
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const configStatus = useMemo(() => getSupabaseConfigStatus(), [])
  const [status, setStatus] = useState<AuthStatus>(() =>
    configStatus.configured ? 'loading' : 'unauthenticated',
  )
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [providerAvailability, setProviderAvailability] =
    useState<AuthProviderAvailability>(INITIAL_PROVIDER_AVAILABILITY)
  const [isRecoverySession, setIsRecoverySession] = useState(false)
  const [sessionExpired, setSessionExpired] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const userRef = useRef<User | null>(null)
  const profileRef = useRef<UserProfile | null>(null)
  const syncSeqRef = useRef(0)

  const applyAuthenticatedState = useCallback(
    (nextUser: User, nextProfile: UserProfile) => {
      syncSeqRef.current += 1
      userRef.current = nextUser
      profileRef.current = nextProfile
      setUser(nextUser)
      setProfile(nextProfile)
      setError(null)
      setSessionExpired(false)
      setStatus('authenticated')
    },
    [],
  )

  const applySignedOutState = useCallback((expired = false) => {
    syncSeqRef.current += 1
    userRef.current = null
    profileRef.current = null
    setUser(null)
    setProfile(null)
    setIsRecoverySession(false)
    if (expired) {
      setSessionExpired(true)
    }
    setStatus('unauthenticated')
  }, [])

  const syncUserSession = useCallback(
    async (
      nextUser: User | null,
      options?: { preserveOnTransientError?: boolean },
    ): Promise<UserProfile | null> => {
      if (!nextUser) {
        applySignedOutState(false)
        return null
      }

      const seq = ++syncSeqRef.current
      userRef.current = nextUser
      setUser(nextUser)

      try {
        const loadedProfile = await fetchUserProfile(nextUser.id, nextUser.email)
        if (seq !== syncSeqRef.current) {
          return profileRef.current
        }
        applyAuthenticatedState(nextUser, loadedProfile)
        return loadedProfile
      } catch (err) {
        if (seq !== syncSeqRef.current) {
          return profileRef.current
        }
        if (options?.preserveOnTransientError && profileRef.current) {
          setError(
            err instanceof Error
              ? err.message
              : 'Temporary error syncing your ROADIX profile.',
          )
          return profileRef.current
        }
        userRef.current = null
        profileRef.current = null
        setUser(null)
        setProfile(null)
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load your ROADIX Web profile.',
        )
        setStatus('unauthenticated')
        return null
      }
    },
    [applyAuthenticatedState, applySignedOutState],
  )

  useEffect(() => {
    if (!configStatus.configured) {
      return
    }

    let cancelled = false

    void fetchAuthProviderAvailability().then((availability) => {
      if (!cancelled) {
        setProviderAvailability(availability)
      }
    })

    void (async () => {
      try {
        const { user: initialUser, sessionExpired: expired } =
          await getInitialAuthSession()
        if (cancelled) return
        if (expired) {
          applySignedOutState(true)
          return
        }
        await syncUserSession(initialUser)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to restore previous session.',
          )
          applySignedOutState(false)
        }
      }
    })()

    const supabase = getSupabaseClient()
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (cancelled || event === 'INITIAL_SESSION') {
        return
      }

      if (event === 'SIGNED_OUT') {
        applySignedOutState(false)
        return
      }

      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoverySession(true)
        void syncUserSession(session?.user ?? null)
        return
      }

      if (event === 'TOKEN_REFRESHED') {
        void syncUserSession(session?.user ?? null, {
          preserveOnTransientError: true,
        })
        return
      }

      if (
        event === 'SIGNED_IN' &&
        session?.user &&
        userRef.current?.id === session.user.id &&
        profileRef.current
      ) {
        return
      }

      void syncUserSession(session?.user ?? null)
    })

    return () => {
      cancelled = true
      subscription.unsubscribe()
    }
  }, [
    applySignedOutState,
    configStatus.configured,
    syncUserSession,
  ])

  const clearSessionExpired = useCallback(() => {
    setSessionExpired(false)
  }, [])

  const refreshProviderAvailability = useCallback(async () => {
    const latest = await fetchAuthProviderAvailability(true)
    setProviderAvailability(latest)
    return latest
  }, [])

  const signIn = useCallback(
    async (input: SignInInput) => {
      const result = await signInWithPassword(input)
      if (result.ok && result.user && result.profile) {
        applyAuthenticatedState(result.user, result.profile)
      }
      return result
    },
    [applyAuthenticatedState],
  )

  const signInWithOAuth = useCallback(
    async (
      provider: OAuthProvider,
      options?: {
        redirectPath?: string | null
        intent?: SignupRoleOption
        workshopName?: string | null
      },
    ) => {
      return signInWithOAuthProvider(provider, options)
    },
    [],
  )

  const register = useCallback(
    async (input: RegisterInput) => {
      const result = await registerAccount(input)
      if (result.ok && result.user && result.profile) {
        applyAuthenticatedState(result.user, result.profile)
      }
      return result
    },
    [applyAuthenticatedState],
  )

  const resendVerification = useCallback(async (email: string) => {
    return resendConfirmationEmail(email)
  }, [])

  const requestPasswordReset = useCallback(async (email: string) => {
    return requestPasswordResetService(email)
  }, [])

  const updatePassword = useCallback(
    async (input: { password: string; confirmPassword: string }) => {
      const res = await updateAccountPassword(input)
      if (res.ok) {
        setIsRecoverySession(false)
      }
      return res
    },
    [],
  )

  const submitMechanicOnboarding = useCallback(
    async (workshopName: string) => {
      await submitMechanicOnboardingService(workshopName)
      const { user: activeUser } = await getInitialAuthSession()
      if (activeUser) {
        await syncUserSession(activeUser)
      }
    },
    [syncUserSession],
  )

  const signOut = useCallback(async () => {
    await signOutAccount()
    setError(null)
    applySignedOutState(false)
  }, [applySignedOutState])

  // Stable callback ref-backed identity prevents cancelling in-flight callbacks
  const refreshProfile = useCallback(async () => {
    if (!configStatus.configured) {
      return null
    }
    const { user: sessionUser } = await getInitialAuthSession()
    const targetUser = sessionUser ?? userRef.current
    return syncUserSession(targetUser)
  }, [configStatus.configured, syncUserSession])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      profile,
      configStatus,
      providerAvailability,
      isRecoverySession,
      sessionExpired,
      error,
      clearSessionExpired,
      refreshProviderAvailability,
      signIn,
      signInWithOAuth,
      register,
      resendVerification,
      requestPasswordReset,
      updatePassword,
      submitMechanicOnboarding,
      signOut,
      refreshProfile,
    }),
    [
      clearSessionExpired,
      configStatus,
      error,
      isRecoverySession,
      profile,
      providerAvailability,
      refreshProfile,
      refreshProviderAvailability,
      register,
      requestPasswordReset,
      resendVerification,
      sessionExpired,
      signIn,
      signInWithOAuth,
      signOut,
      status,
      submitMechanicOnboarding,
      updatePassword,
      user,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
