import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, KeyRound, Lock } from 'lucide-react'
import RoadixMark from '../../../02_BRANDING_AND_ASSETS/logos/roadix-mark.png'
import authExpresswayArtwork from '../../assets/roadix-auth-expressway.webp'
import { PhoneAlertIcon, ShieldCheckIcon } from '../../components/ui/index.ts'

const ROLE_BOUNDARY_SUMMARY = [
  {
    role: 'Motorist',
    detail:
      'Register vehicles, create breakdown requests, and approve itemized repair quotes.',
    dotClass: 'bg-[#34D399]',
  },
  {
    role: 'Field Mechanic',
    detail:
      'Admin-verified technicians accept open dispatches and submit itemized BDT quotes.',
    dotClass: 'bg-[#FBBF24]',
  },
  {
    role: 'Operations Admin',
    detail:
      'Server-provisioned role for verifying mechanics, reassigning requests, and audit review.',
    dotClass: 'bg-[#60A5FA]',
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
    <div className="min-h-screen bg-surface text-chassis lg:grid lg:grid-cols-12">
      <div className="flex min-h-screen flex-col justify-between bg-surface lg:col-span-6 xl:col-span-6">
        <header className="flex items-center justify-between gap-4 border-b border-border-subtle px-5 py-3.5 sm:px-10 lg:border-b-0 lg:pt-8">
          <div className="flex items-center gap-4">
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
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-ink-muted no-underline transition-[background-color,color] duration-150 hover:bg-surface-subtle hover:text-chassis"
              to="/"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Homepage</span>
            </Link>
          </div>

          <a
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-crimson-border bg-crimson-soft px-3 py-1.5 text-xs font-bold text-crimson-hover no-underline lg:hidden"
            href="tel:999"
          >
            <PhoneAlertIcon className="h-3.5 w-3.5" />
            <span className="tabular-nums">999 Emergency</span>
          </a>
        </header>

        <main
          className="mx-auto flex w-full max-w-[448px] flex-1 flex-col justify-center px-5 py-8 sm:px-6 lg:py-10"
          id="main-content"
        >
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-porcelain px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
              <Lock className="h-3 w-3 text-cat-tire" />
              <span>ROADIX Web Authentication</span>
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis sm:text-3xl">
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

      <aside className="relative hidden overflow-hidden bg-chassis text-white lg:col-span-6 lg:flex lg:flex-col lg:justify-between">
        <img
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
          height="1280"
          src={authExpresswayArtwork}
          width="960"
        />
        <div
          aria-hidden="true"
          className="roadix-ops-grid absolute inset-0 opacity-60"
        />
        <div
          aria-hidden="true"
          className="roadix-hero-glow pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-chassis/95 via-chassis/75 to-chassis/95"
        />

        <div className="relative z-10 flex flex-1 flex-col justify-center px-12 py-12 xl:px-16">
          <div className="max-w-md">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-semibold text-slate-200 backdrop-blur-sm">
              <KeyRound className="h-3.5 w-3.5 text-[#34D399]" />
              <span>PKCE OAuth &amp; PostgreSQL RLS Active</span>
            </div>

            <h2 className="mt-6 font-display text-3xl font-extrabold leading-tight tracking-[-0.03em] text-white xl:text-4xl">
              Verified access for every side of the{' '}
              <span className="roadix-text-gradient">roadside response.</span>
            </h2>

            <p className="mt-4 text-sm leading-6 text-slate-300">
              Sign in with Email, Google, GitHub, or Facebook. Every session is
              scoped to your database-verified role and protected by PostgreSQL
              Row Level Security.
            </p>

            <ul className="mt-8 space-y-3 border-t border-white/15 pt-6">
              {ROLE_BOUNDARY_SUMMARY.map((item) => (
                <li
                  key={item.role}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.dotClass}`}
                  />
                  <div>
                    <p className="font-display text-sm font-bold text-white">
                      {item.role}
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-slate-300">
                      {item.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative z-10 border-t border-white/15 bg-chassis/90 px-12 py-5 backdrop-blur-sm xl:px-16">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <ShieldCheckIcon className="h-4 w-4 shrink-0 text-[#34D399]" />
              <span>
                Police, Fire &amp; Medical Emergencies in Bangladesh
              </span>
            </div>
            <a
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-crimson px-3.5 py-2 text-xs font-bold text-white no-underline transition-[background-color] duration-150 hover:bg-crimson-hover"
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
