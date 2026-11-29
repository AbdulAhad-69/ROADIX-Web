import { useState } from 'react'
import RoadixMark from '../../../02_BRANDING_AND_ASSETS/logos/roadix-mark.png'
import { CloseIcon, MenuIcon, PhoneAlertIcon } from './Icons.tsx'
import { StatusBadge } from './StatusBadge.tsx'

const NAV_LINKS = [
  { href: '#services', label: 'Services' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#quote-standard', label: 'Quote Standard' },
  { href: '#request-intake-section', label: 'Request Draft' },
  { href: '#lifecycle-demo', label: 'Lifecycle Demo' },
] as const

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface/95 backdrop-blur-sm">
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-chassis focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        href="#main-content"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <a
          className="flex min-h-11 items-center gap-3 rounded-xl pr-2 no-underline"
          href="#top"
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
            <span className="rounded-md bg-surface-subtle px-1.5 py-0.5 text-[11px] font-semibold text-ink-muted">
              Web
            </span>
          </div>
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              className="inline-flex min-h-10 items-center whitespace-nowrap rounded-xl px-2.5 py-2 text-sm font-medium text-ink-muted transition-[background-color,color] duration-150 ease-[var(--ease-roadix)] hover:bg-surface-subtle hover:text-chassis xl:px-3.5"
              href={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <span className="hidden xl:inline-flex">
            <StatusBadge className="whitespace-nowrap" tone="prototype">
              Local prototype
            </StatusBadge>
          </span>
          <a
            className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-crimson-border bg-crimson-soft px-3.5 py-2 text-xs font-bold text-crimson-hover transition-[background-color,border-color] duration-150 ease-[var(--ease-roadix)] hover:border-crimson hover:bg-crimson hover:text-white"
            href="tel:999"
          >
            <PhoneAlertIcon className="h-4 w-4" />
            <span className="tabular-nums">999 Emergency</span>
          </a>
        </div>

        <div className="flex items-center gap-2.5 lg:hidden">
          <a
            className="hidden min-h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-crimson-border bg-crimson-soft px-3 py-2 text-xs font-bold text-crimson-hover sm:inline-flex"
            href="tel:999"
          >
            <PhoneAlertIcon className="h-4 w-4" />
            <span className="tabular-nums">999 Emergency</span>
          </a>
          <button
            aria-controls="mobile-nav-drawer"
            aria-expanded={mobileMenuOpen}
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-surface text-chassis transition-[background-color,border-color] duration-150 hover:bg-surface-subtle"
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
      </div>

      {mobileMenuOpen && (
        <div
          className="border-t border-border-subtle bg-surface px-4 pb-4 pt-3 lg:hidden"
          id="mobile-nav-drawer"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                className="flex min-h-12 items-center rounded-xl px-3 text-sm font-semibold text-chassis hover:bg-surface-subtle"
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
            <StatusBadge tone="prototype">Local prototype</StatusBadge>
            <a
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-crimson-border bg-crimson-soft px-3.5 py-2 text-xs font-bold text-crimson-hover"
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
