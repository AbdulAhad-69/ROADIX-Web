import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { AlertTriangleIcon } from '../../components/ui/index.ts'
import { getSupabaseProjectMeta } from '../../lib/supabase/client.ts'
import { useAuth } from './authContextStore.ts'
import type { OAuthProvider, SignupRoleOption } from './types.ts'

function GoogleMark() {
  return (
    <svg aria-hidden="true" className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
      <path
        d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.5a4.7 4.7 0 0 1-2 3.1v2.6h3.3c1.9-1.8 3-4.4 3-7.6Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2.1 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2H2.9v2.7A10 10 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.3 13.8a6 6 0 0 1 0-3.7V7.4H2.9a10 10 0 0 0 0 9.1l3.4-2.7Z"
        fill="#FBBC05"
      />
      <path
        d="M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 2.9 7.4l3.4 2.7C7.1 7.8 9.4 6 12 6Z"
        fill="#EA4335"
      />
    </svg>
  )
}

function GitHubMark() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 shrink-0 text-chassis"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        clipRule="evenodd"
        d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.19-3.37-1.19-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.28.1-2.66 0 0 .84-.27 2.75 1.03a9.5 9.5 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.41.1 2.66.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"
        fillRule="evenodd"
      />
    </svg>
  )
}

function FacebookMark() {
  return (
    <svg aria-hidden="true" className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
      <circle cx="12" cy="12" fill="#1877F2" r="10" />
      <path
        d="M15.6 12.7l.4-2.8h-2.7V8.1c0-.8.4-1.5 1.6-1.5h1.2V4.2s-1.1-.2-2.2-.2c-2.2 0-3.7 1.3-3.7 3.8v2.1H7.7v2.8h2.5v6.8a10 10 0 0 0 3.1 0v-6.8h2.3Z"
        fill="#FFFFFF"
      />
    </svg>
  )
}

const PROVIDERS: Array<{
  id: OAuthProvider
  label: string
  icon: () => ReturnType<typeof GoogleMark>
}> = [
  { id: 'google', label: 'Google', icon: GoogleMark },
  { id: 'github', label: 'GitHub', icon: GitHubMark },
  { id: 'facebook', label: 'Facebook', icon: FacebookMark },
]

export function SocialAuthButtons({
  mode,
  redirectPath,
  intent = 'motorist',
  workshopName,
}: {
  mode: 'signin' | 'signup'
  redirectPath?: string | null
  intent?: SignupRoleOption
  workshopName?: string
}) {
  const {
    configStatus,
    providerAvailability,
    refreshProviderAvailability,
    signInWithOAuth,
  } = useAuth()
  const [loadingProvider, setLoadingProvider] =
    useState<OAuthProvider | null>(null)
  const [providerNotice, setProviderNotice] = useState<{
    provider: string
    message: string
    showDashboardHint: boolean
  } | null>(null)

  const projectMeta = getSupabaseProjectMeta()

  async function handleProviderClick(provider: OAuthProvider, label: string) {
    setProviderNotice(null)

    if (!configStatus.configured) {
      setProviderNotice({
        provider: label,
        message:
          'Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local to launch OAuth authentication.',
        showDashboardHint: false,
      })
      return
    }

    setLoadingProvider(provider)

    let latestAvailability = providerAvailability
    if (!latestAvailability.loaded || !latestAvailability[provider]) {
      latestAvailability = await refreshProviderAvailability()
    }

    if (latestAvailability.loaded && !latestAvailability[provider]) {
      setLoadingProvider(null)
      setProviderNotice({
        provider: label,
        message: `${label} OAuth is wired via PKCE in the frontend (/auth/callback), but ${label} is still disabled in the ROADIX-Web Supabase Dashboard.`,
        showDashboardHint: true,
      })
      return
    }

    const result = await signInWithOAuth(provider, {
      redirectPath,
      intent,
      workshopName,
    })

    if (!result.ok) {
      setLoadingProvider(null)
      setProviderNotice({
        provider: label,
        message: result.message,
        showDashboardHint: result.code !== 'not_configured',
      })
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {PROVIDERS.map((item) => {
          const IconComponent = item.icon
          const isBusy = loadingProvider === item.id
          const isDisabledInDashboard =
            providerAvailability.loaded && !providerAvailability[item.id]
          return (
            <button
              key={item.id}
              aria-label={`${mode === 'signin' ? 'Continue' : 'Sign up'} with ${item.label}${isDisabledInDashboard ? ' (Dashboard setup needed)' : ''}`}
              className={[
                'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold shadow-2xs transition-[background-color,border-color,box-shadow,transform] duration-150 ease-[var(--ease-roadix)] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60',
                isDisabledInDashboard
                  ? 'border-border-subtle bg-porcelain/70 text-ink-muted hover:border-border-strong hover:bg-porcelain hover:text-chassis'
                  : 'border-border-strong bg-white text-chassis hover:border-chassis/35 hover:bg-porcelain hover:shadow-xs',
              ].join(' ')}
              disabled={loadingProvider !== null}
              onClick={() => void handleProviderClick(item.id, item.label)}
              type="button"
            >
              {isBusy ? (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-chassis border-t-transparent"
                />
              ) : (
                <IconComponent />
              )}
              <span>{item.label}</span>
              {isDisabledInDashboard && (
                <span className="rounded-md border border-cat-battery-border bg-cat-battery-soft px-1.5 py-0.5 text-[10px] font-bold text-cat-battery-ink">
                  Setup
                </span>
              )}
            </button>
          )
        })}
      </div>

      {providerNotice && (
        <div
          className="rounded-2xl border border-cat-battery-border bg-cat-battery-soft p-3.5 text-xs leading-5 text-chassis"
          role="alert"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-cat-battery-ink" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="font-display font-bold text-cat-battery-ink">
                {providerNotice.provider} OAuth provider configuration needed
              </p>
              <p className="text-chassis-soft">{providerNotice.message}</p>
              {providerNotice.showDashboardHint && projectMeta.callbackUrl && (
                <div className="space-y-1 pt-0.5 text-[11px] text-chassis-soft">
                  <p>
                    Supabase callback URL:{' '}
                    <code className="inline-block max-w-full break-all rounded bg-white px-1.5 py-0.5 font-mono font-semibold text-chassis">
                      {projectMeta.callbackUrl}
                    </code>
                  </p>
                  {projectMeta.dashboardProvidersUrl && (
                    <a
                      className="inline-flex items-center gap-1 font-semibold text-cat-tire-ink underline"
                      href={projectMeta.dashboardProvidersUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <span>
                        Enable {providerNotice.provider} in Supabase Auth Providers
                      </span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
