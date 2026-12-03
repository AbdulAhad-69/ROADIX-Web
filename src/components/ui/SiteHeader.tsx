import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import RoadixMark from '../../../02_BRANDING_AND_ASSETS/logos/roadix-mark.png'
import { useAuth } from '../../features/auth/authContextStore.ts'
import {
  getDefaultRouteForRole,
  getRoleDisplayLabel,
} from '../../features/auth/validation.ts'
import {
  CloseIcon,
  LogOutIcon,
  MenuIcon,
  PhoneAlertIcon,
} from './Icons.tsx'
import { StatusBadge } from './StatusBadge.tsx'
import { useToast } from './toastStore.ts'
import { UserAvatar } from './UserAvatar.tsx'

const SECTION_LINKS = [
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#workflow', label: 'How It Works' },
  { href: '#workspaces', label: 'Workspaces' },
  { href: '#faq', label: 'FAQ' },
] as const

export function SiteHeader({
  showSectionLinks = false,
}: {
  variant?: 'light' | 'dark'
  showSectionLinks?: boolean
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const { status, profile, signOut } = useAuth()
  const { pushToast } = useToast()
  const navigate = useNavigate()

  const workspaceRoute = profile ? getDefaultRouteForRole(profile) : '/app'

  useEffect(() => {
    if (!mobileMenuOpen) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileMenuOpen])

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut()
      setMobileMenuOpen(false)
      navigate('/login')
    } catch (err) {
      pushToast({
        title: 'Sign-out issue',
        description:
          err instanceof Error ? err.message : 'Unable to clear session cleanly.',
        variant: 'error',
      })
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle/85 bg-white/88 text-chassis backdrop-blur-xl">
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-chassis focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        href="#main-content"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-7">
          <Link
            className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl pr-2 no-underline"
            to="/"
          >
            <img
              alt="ROADIX"
              className="h-9 w-9 shrink-0 object-contain"
              height="36"
              src={RoadixMark}
              width="36"
            />
            <div className="flex items-baseline gap-2">
              <span className="font-display text-lg font-extrabold tracking-[-0.03em] text-chassis">
                ROADIX
              </span>
              <span className="rounded-md border border-border-subtle bg-porcelain px-1.5 py-0.5 text-[11px] font-semibold text-ink-muted">
                Web
              </span>
            </div>
          </Link>

          {showSectionLinks && (
            <nav
              aria-label="Homepage sections"
              className="hidden items-center gap-1 lg:flex"
            >
              {SECTION_LINKS.map((item) => (
                <a
                  key={item.href}
                  className="rounded-xl px-3 py-2 text-xs font-semibold text-ink-muted no-underline transition-[background-color,color] duration-150 hover:bg-porcelain hover:text-chassis"
                  href={item.href}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}
        </div>

        <div className="hidden shrink-0 items-center gap-2.5 sm:flex">
          <a
            className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-crimson-border bg-crimson-soft px-3 py-2 text-xs font-bold text-crimson-hover no-underline transition-[background-color,border-color,color] duration-150 ease-[var(--ease-roadix)] hover:border-crimson hover:bg-crimson hover:text-white"
            href="tel:999"
          >
            <PhoneAlertIcon className="h-4 w-4 shrink-0" />
            <span className="tabular-nums">999 Emergency</span>
          </a>

          {status === 'authenticated' && profile ? (
            <>
              <span className="hidden md:inline-flex">
                <StatusBadge tone="info">
                  {getRoleDisplayLabel(profile)}
                </StatusBadge>
              </span>
              <Link
                className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-xl bg-chassis px-3.5 py-1.5 text-xs font-semibold text-white no-underline shadow-xs transition-[background-color,transform] duration-150 hover:bg-chassis-soft active:scale-[0.985]"
                to={workspaceRoute}
              >
                <UserAvatar
                  avatarUrl={profile.avatarUrl}
                  fullName={profile.fullName}
                  size="sm"
                />
                <span>Open workspace</span>
              </Link>
              <button
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-border-strong bg-white px-3 py-2 text-xs font-semibold text-chassis transition-[background-color,border-color] duration-150 hover:bg-porcelain disabled:opacity-60"
                disabled={signingOut}
                onClick={() => void handleSignOut()}
                type="button"
              >
                <LogOutIcon className="h-3.5 w-3.5 shrink-0" />
                <span>{signingOut ? 'Signing out…' : 'Sign out'}</span>
              </button>
            </>
          ) : (
            <>
              <Link
                className="inline-flex min-h-10 items-center whitespace-nowrap rounded-xl border border-border-strong bg-white px-3.5 py-2 text-xs font-semibold text-chassis no-underline transition-[background-color,border-color] duration-150 hover:border-chassis/35 hover:bg-porcelain"
                to="/login"
              >
                Sign in
              </Link>
              <Link
                className="inline-flex min-h-10 items-center whitespace-nowrap rounded-xl bg-crimson px-4 py-2 text-xs font-semibold text-white no-underline shadow-[var(--shadow-cta)] transition-[background-color,transform] duration-150 hover:bg-crimson-hover active:scale-[0.985]"
                to="/register"
              >
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          aria-controls="mobile-nav-drawer"
          aria-expanded={mobileMenuOpen}
          aria-label={
            mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-white text-chassis transition-[background-color,border-color] duration-150 hover:bg-porcelain sm:hidden"
          onClick={() => setMobileMenuOpen((open) => !open)}
          type="button"
        >
          {mobileMenuOpen ? (
            <CloseIcon className="h-5 w-5" />
          ) : (
            <MenuIcon className="h-5 w-5" />
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <div
          className="border-t border-border-subtle bg-white px-4 pb-4 pt-3 text-chassis sm:hidden"
          id="mobile-nav-drawer"
        >
          <div className="flex flex-col gap-2.5">
            {showSectionLinks && (
              <nav
                aria-label="Mobile section navigation"
                className="grid grid-cols-2 gap-1.5 pb-1"
              >
                {SECTION_LINKS.map((item) => (
                  <a
                    key={item.href}
                    className="inline-flex min-h-10 items-center justify-center rounded-xl border border-border-subtle bg-porcelain px-3 text-xs font-semibold text-chassis no-underline hover:bg-surface-subtle"
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            )}

            {status === 'authenticated' && profile ? (
              <>
                <div className="flex items-center justify-between gap-2 rounded-2xl border border-border-subtle bg-porcelain px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <UserAvatar
                      avatarUrl={profile.avatarUrl}
                      fullName={profile.fullName}
                      size="sm"
                    />
                    <span className="text-xs font-semibold">
                      {profile.fullName}
                    </span>
                  </div>
                  <StatusBadge tone="info">
                    {getRoleDisplayLabel(profile)}
                  </StatusBadge>
                </div>
                <Link
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-crimson px-4 py-2 text-sm font-semibold text-white no-underline"
                  onClick={() => setMobileMenuOpen(false)}
                  to={workspaceRoute}
                >
                  Open workspace
                </Link>
                <button
                  className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-border-strong bg-white px-4 py-2 text-sm font-semibold text-chassis disabled:opacity-60"
                  disabled={signingOut}
                  onClick={() => void handleSignOut()}
                  type="button"
                >
                  {signingOut ? 'Signing out…' : 'Sign out'}
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-border-strong bg-white px-4 py-2.5 text-sm font-semibold text-chassis no-underline"
                  onClick={() => setMobileMenuOpen(false)}
                  to="/login"
                >
                  Sign in
                </Link>
                <Link
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-crimson px-4 py-2.5 text-sm font-semibold text-white no-underline"
                  onClick={() => setMobileMenuOpen(false)}
                  to="/register"
                >
                  Create account
                </Link>
              </div>
            )}

            <a
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-crimson-border bg-crimson-soft px-3.5 py-2 text-xs font-bold text-crimson-hover no-underline"
              href="tel:999"
            >
              <PhoneAlertIcon className="h-4 w-4" />
              <span className="tabular-nums">Call 999 Emergency</span>
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
