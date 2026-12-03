import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, KeyRound, Lock } from 'lucide-react'
import RoadixMark from '../../../02_BRANDING_AND_ASSETS/logos/roadix-mark.png'
import authLightArtwork from '../../assets/roadix-auth-light.webp'
import { PhoneAlertIcon, ShieldCheckIcon } from '../../components/ui/index.ts'

const ROLE_BOUNDARY_SUMMARY = [
  {
    role: 'Motorist',
    detail:
      'Register vehicles, create breakdown requests, and approve itemized repair quotes.',
    dotClass: 'bg-cat-fuel',
    badgeClass: 'border-cat-fuel-border bg-cat-fuel-soft text-cat-fuel-ink',
  },
  {
    role: 'Field Mechanic',
    detail:
      'Admin-verified technicians accept open dispatches and submit itemized BDT quotes.',
    dotClass: 'bg-cat-battery',
    badgeClass:
      'border-cat-battery-border bg-cat-battery-soft text-cat-battery-ink',
  },
  {
    role: 'Operations Admin',
    detail:
      'Server-provisioned role for verifying mechanics, reassigning requests, and audit review.',
    dotClass: 'bg-cat-tire',
    badgeClass: 'border-cat-tire-border bg-cat-tire-soft text-cat-tire-ink',
  },
] as const

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <div className="min-h-screen bg-white text-chassis lg:grid lg:grid-cols-12">
      <div className="flex min-h-screen flex-col justify-between bg-white lg:col-span-6">
        <header className="flex items-center justify-between gap-4 border-b border-border-subtle px-5 py-3.5 sm:px-10 lg:border-b-0 lg:pt-8">
          <div className="flex items-center gap-3">
            <Link
              className="inline-flex min-h-11 items-center gap-2.5 rounded-xl no-underline"
              to="/"
            >
              <img
                alt="ROADIX"
                className="h-8 w-8 shrink-0 object-contain"
                height="32"
                src={RoadixMark}
                width="32"
              />
              <span className="font-display text-base font-extrabold tracking-[-0.03em] text-chassis">
                ROADIX
              </span>
            </Link>

            <Link
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-subtle bg-porcelain px-3 text-xs font-semibold text-ink-muted no-underline transition-[background-color,border-color,color] duration-150 hover:border-border-strong hover:bg-surface-subtle hover:text-chassis"
              to="/"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Homepage</span>
            </Link>
          </div>

          <a
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-crimson-border bg-crimson-soft px-3 py-1.5 text-xs font-bold text-crimson-hover no-underline transition-colors hover:bg-crimson hover:text-white lg:hidden"
            href="tel:999"
          >
            <PhoneAlertIcon className="h-3.5 w-3.5" />
            <span className="tabular-nums">999 Emergency</span>
          </a>
        </header>

        <main
          className="roadix-step-enter mx-auto flex w-full max-w-[464px] flex-1 flex-col justify-center px-5 py-8 sm:px-6 lg:py-10"
          id="main-content"
        >
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-porcelain px-3 py-1 text-[11px] font-semibold text-ink-muted">
              <Lock className="h-3 w-3 text-cat-tire" />
              <span>ROADIX Web Authentication</span>
            </span>
            <h1 className="mt-3.5 font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-ink-muted">{subtitle}</p>
          </div>

          {children}
        </main>

        <footer className="border-t border-border-subtle px-5 py-4 text-xs text-ink-subtle sm:px-10 lg:border-t-0 lg:pb-6">
          <span>ROADIX Web · Isolated PostgreSQL &amp; Row Level Security</span>
        </footer>
      </div>

      <aside className="roadix-light-grid relative hidden overflow-hidden border-l border-border-subtle bg-gradient-to-br from-porcelain via-white to-crimson-soft/40 text-chassis lg:col-span-6 lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="roadix-light-mesh pointer-events-none absolute inset-0"
        />

        <div className="relative z-10 flex flex-1 flex-col justify-center px-10 py-10 xl:px-14">
          <div className="mx-auto w-full max-w-lg">
            <div className="inline-flex items-center gap-2 rounded-full border border-cat-fuel-border bg-white px-3 py-1 text-xs font-semibold text-cat-fuel-ink shadow-2xs">
              <KeyRound className="h-3.5 w-3.5" />
              <span>PKCE OAuth &amp; PostgreSQL RLS Active</span>
            </div>

            <h2 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-[-0.03em] text-chassis xl:text-[34px]">
              Verified access for every side of the{' '}
              <span className="roadix-accent-gradient">roadside response.</span>
            </h2>

            <p className="mt-3 text-sm leading-6 text-ink-muted">
              Sign in with Email, Google, GitHub, or Facebook. Every session is
              scoped to your database-verified role and protected by PostgreSQL
              Row Level Security.
            </p>

            <div className="mt-6 overflow-hidden rounded-3xl border border-border-subtle bg-white p-2.5 shadow-[var(--shadow-card)]">
              <img
                alt="Light studio 3D editorial emblem showing a frosted security shield, location pin, and precision wrench"
                className="block aspect-[4/3] max-h-56 w-full rounded-2xl object-cover object-center"
                height="840"
                src={authLightArtwork}
                width="1120"
              />
            </div>

            <ul className="mt-5 space-y-2.5">
              {ROLE_BOUNDARY_SUMMARY.map((item) => (
                <li
                  key={item.role}
                  className="flex items-start gap-3 rounded-2xl border border-border-subtle bg-white/90 p-3.5 shadow-2xs backdrop-blur-xs"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.dotClass}`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-xs font-bold text-chassis">
                        {item.role}
                      </p>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${item.badgeClass}`}
                      >
                        RLS Isolated
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-5 text-ink-muted">
                      {item.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative z-10 border-t border-border-subtle bg-white/85 px-10 py-4 backdrop-blur-sm xl:px-14">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
              <ShieldCheckIcon className="h-4 w-4 shrink-0 text-cat-fuel" />
              <span>
                Police, Fire &amp; Medical Emergencies in Bangladesh
              </span>
            </div>
            <a
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-crimson px-3.5 py-2 text-xs font-bold text-white no-underline shadow-[var(--shadow-cta)] transition-[background-color] duration-150 hover:bg-crimson-hover"
              href="tel:999"
            >
              <PhoneAlertIcon className="h-3.5 w-3.5" />
              <span className="tabular-nums">999 Emergency</span>
            </a>
          </div>
        </div>
      </aside>
    </div>
  )
}
