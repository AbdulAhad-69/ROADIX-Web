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
  variant = 'light',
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
  const isDark = variant === 'dark'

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
    <header
      className={[
        'sticky top-0 z-30 border-b backdrop-blur-md',
        isDark
          ? 'border-slate-800/80 bg-chassis/95 text-white'
          : 'border-border-subtle bg-surface/95 text-chassis',
      ].join(' ')}
    >
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-chassis focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        href="#main-content"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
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
              <span
                className={[
                  'font-display text-lg font-extrabold tracking-[-0.03em]',
                  isDark ? 'text-white' : 'text-chassis',
                ].join(' ')}
              >
                ROADIX
              </span>
              <span
                className={[
                  'rounded-md px-1.5 py-0.5 text-[11px] font-semibold',
                  isDark
                    ? 'bg-white/10 text-slate-300'
                    : 'bg-surface-subtle text-ink-muted',
                ].join(' ')}
              >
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
                  className={[
                    'rounded-lg px-3 py-2 text-xs font-semibold no-underline transition-colors duration-150',
                    isDark
                      ? 'text-slate-300 hover:bg-white/8 hover:text-white'
                      : 'text-ink-muted hover:bg-surface-subtle hover:text-chassis',
                  ].join(' ')}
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
            className={[
              'inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-bold no-underline transition-[background-color,border-color,color] duration-150 ease-[var(--ease-roadix)]',
              isDark
                ? 'border-crimson/40 bg-crimson/15 text-red-200 hover:border-crimson hover:bg-crimson hover:text-white'
                : 'border-crimson-border bg-crimson-soft text-crimson-hover hover:border-crimson hover:bg-crimson hover:text-white',
            ].join(' ')}
            href="tel:999"
          >
            <PhoneAlertIcon className="h-4 w-4 shrink-0" />
            <span className="tabular-nums">999 Emergency</span>
          </a>

          {status === 'authenticated' && profile ? (
            <>
              <span className="hidden md:inline-flex">
                <StatusBadge tone={isDark ? 'dark' : 'info'}>
                  {getRoleDisplayLabel(profile)}
                </StatusBadge>
              </span>
              <Link
                className={[
                  'inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold no-underline transition-[background-color] duration-150',
                  isDark
                    ? 'bg-white text-chassis hover:bg-slate-200'
                    : 'bg-chassis text-white hover:bg-chassis-soft',
                ].join(' ')}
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
                className={[
                  'inline-flex min-h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-semibold transition-[background-color] duration-150 disabled:opacity-60',
                  isDark
                    ? 'border-slate-700 bg-chassis-soft text-slate-200 hover:bg-slate-800'
                    : 'border-border-strong bg-surface text-chassis hover:bg-surface-subtle',
                ].join(' ')}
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
                className={[
                  'inline-flex min-h-10 items-center whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-semibold no-underline transition-[background-color,border-color] duration-150',
                  isDark
                    ? 'border-slate-700 bg-chassis-soft text-slate-200 hover:border-slate-500 hover:bg-slate-800'
                    : 'border-border-strong bg-surface text-chassis hover:bg-surface-subtle',
                ].join(' ')}
                to="/login"
              >
                Sign in
              </Link>
              <Link
                className={[
                  'inline-flex min-h-10 items-center whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold no-underline transition-[background-color] duration-150',
                  isDark
                    ? 'bg-crimson text-white hover:bg-crimson-hover'
                    : 'bg-chassis text-white hover:bg-chassis-soft',
                ].join(' ')}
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
          className={[
            'inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border transition-[background-color,border-color] duration-150 sm:hidden',
            isDark
              ? 'border-slate-700 bg-chassis-soft text-white hover:bg-slate-800'
              : 'border-border-subtle bg-surface text-chassis hover:bg-surface-subtle',
          ].join(' ')}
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
          className={[
            'border-t px-4 pb-4 pt-3 sm:hidden',
            isDark
              ? 'border-slate-800 bg-chassis text-white'
              : 'border-border-subtle bg-surface text-chassis',
          ].join(' ')}
          id="mobile-nav-drawer"
        >
          <div className="flex flex-col gap-2.5">
            {showSectionLinks && (
              <nav aria-label="Mobile section navigation" className="grid grid-cols-2 gap-1.5 pb-1">
                {SECTION_LINKS.map((item) => (
                  <a
                    key={item.href}
                    className={[
                      'inline-flex min-h-10 items-center justify-center rounded-xl border px-3 text-xs font-semibold no-underline',
                      isDark
                        ? 'border-slate-800 bg-chassis-soft text-slate-200 hover:bg-slate-800'
                        : 'border-border-subtle bg-porcelain text-chassis hover:bg-surface-subtle',
                    ].join(' ')}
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
                <div
                  className={[
                    'flex items-center justify-between gap-2 rounded-2xl border px-3 py-2.5',
                    isDark
                      ? 'border-slate-800 bg-chassis-soft'
                      : 'border-border-subtle bg-porcelain',
                  ].join(' ')}
                >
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
                  <StatusBadge tone={isDark ? 'dark' : 'info'}>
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
                  className={[
                    'inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-4 py-2 text-sm font-semibold disabled:opacity-60',
                    isDark
                      ? 'border-slate-700 bg-chassis-soft text-slate-200'
                      : 'border-border-strong bg-surface text-chassis',
                  ].join(' ')}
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
                  className={[
                    'inline-flex min-h-12 items-center justify-center rounded-xl border px-4 py-2.5 text-sm font-semibold no-underline',
                    isDark
                      ? 'border-slate-700 bg-chassis-soft text-slate-100'
                      : 'border-border-strong bg-surface text-chassis',
                  ].join(' ')}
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
