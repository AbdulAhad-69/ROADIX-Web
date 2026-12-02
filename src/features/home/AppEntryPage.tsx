import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Wrench,
} from 'lucide-react'
import hero3dArtwork from '../../assets/roadix-hero-3d.webp'
import {
  CarIcon,
  PhoneAlertIcon,
  SiteFooter,
  SiteHeader,
  StatusBadge,
  UsersIcon,
} from '../../components/ui/index.ts'
import { isSupabaseConfigured } from '../../lib/supabase/client.ts'
import {
  listServiceCategories,
  type ServiceCategoryRow,
} from '../app-data/roadixApi.ts'
import { useAuth } from '../auth/authContextStore.ts'
import {
  getDefaultRouteForRole,
  getRoleDisplayLabel,
} from '../auth/validation.ts'
import { HomeBentoSection } from './HomeBentoSection.tsx'
import { HomeFaqSection } from './HomeFaqSection.tsx'
import { HomeWorkflowPreview } from './HomeWorkflowPreview.tsx'

const TRUST_CAPABILITIES = [
  '6 Breakdown Categories',
  'Admin-Verified Mechanics',
  'Itemized Quote Lock',
  'PostgreSQL RLS Isolation',
] as const

const WORKSPACE_PORTALS = [
  {
    id: 'motorist',
    title: 'Motorist Portal',
    route: '/app/motorist',
    barClass: 'bg-crimson',
    accentClasses: 'border-crimson-border bg-crimson-soft text-crimson',
    icon: <CarIcon className="h-5 w-5" />,
    capabilities: [
      'Register passenger cars, motorcycles, and light commercial vehicles',
      'Submit location-specific roadside breakdown requests',
      'Inspect itemized BDT quotations and approve before repair starts',
    ],
  },
  {
    id: 'mechanic',
    title: 'Field Mechanic Console',
    route: '/app/mechanic',
    barClass: 'bg-cat-battery',
    accentClasses:
      'border-cat-battery-border bg-cat-battery-soft text-cat-battery-ink',
    icon: <Wrench className="h-5 w-5" />,
    capabilities: [
      'Apply via admin verification & configure supported service categories',
      'Toggle live On-Duty availability once verified by operations',
      'Accept open jobs, progress repair stages, and issue versioned quotes',
    ],
  },
  {
    id: 'admin',
    title: 'Operations Command',
    route: '/app/admin',
    barClass: 'bg-cat-tire',
    accentClasses: 'border-cat-tire-border bg-cat-tire-soft text-cat-tire-ink',
    icon: <UsersIcon className="h-5 w-5" />,
    capabilities: [
      'Monitor request pipeline, queues, and live completion statistics',
      'Approve or reject mechanic onboarding applications with reason logging',
      'Execute audited manual request reassignments across verified mechanics',
    ],
  },
] as const

export function AppEntryPage() {
  const { status, profile, configStatus } = useAuth()
  const [categories, setCategories] = useState<ServiceCategoryRow[]>([])
  const workspaceRoute = profile ? getDefaultRouteForRole(profile) : '/app'

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      return
    }
    let active = true
    void listServiceCategories()
      .then((rows) => {
        if (active) setCategories(rows)
      })
      .catch(() => {
        // Fallback gracefully to static BREAKDOWN_CATEGORIES metadata
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-porcelain text-chassis">
      <SiteHeader showSectionLinks variant="dark" />

      <main className="flex-1" id="main-content">
        {/* Hero */}
        <section className="roadix-ops-grid relative overflow-hidden border-b border-slate-800 bg-chassis text-white">
          <div
            aria-hidden="true"
            className="roadix-hero-glow pointer-events-none absolute inset-0"
          />

          <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8 lg:py-20">
            <div className="lg:col-span-6">
              <StatusBadge tone="dark">
                {configStatus.configured
                  ? 'Connected to ROADIX-Web PostgreSQL & Auth'
                  : 'Supabase environment required'}
              </StatusBadge>

              <h1 className="mt-5 font-display text-3xl font-extrabold tracking-[-0.035em] text-white sm:text-5xl sm:leading-[1.06]">
                Roadside assistance{' '}
                <span className="roadix-text-gradient">
                  engineered for clarity.
                </span>
              </h1>

              <p className="mt-4 max-w-[52ch] text-sm leading-7 text-slate-300 sm:text-base">
                Coordinated roadside dispatch connecting stranded motorists,
                admin-verified mechanics, and operations oversight—backed by
                PostgreSQL Row Level Security and locked itemized quotations.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {status === 'authenticated' && profile ? (
                  <>
                    <Link
                      className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-crimson px-6 py-3 text-sm font-semibold text-white no-underline shadow-[var(--shadow-cta)] transition-[background-color,transform] duration-150 hover:bg-crimson-hover active:scale-[0.985]"
                      to={workspaceRoute}
                    >
                      <span>Open {getRoleDisplayLabel(profile)} workspace</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <a
                      className="inline-flex min-h-12 items-center rounded-2xl border border-slate-600 bg-chassis-soft px-6 py-3 text-sm font-semibold text-porcelain no-underline transition-[background-color,border-color] duration-150 hover:border-slate-400 hover:bg-slate-800"
                      href="#workflow"
                    >
                      Explore workflow
                    </a>
                  </>
                ) : (
                  <>
                    <Link
                      className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-crimson px-6 py-3 text-sm font-semibold text-white no-underline shadow-[var(--shadow-cta)] transition-[background-color,transform] duration-150 hover:bg-crimson-hover active:scale-[0.985]"
                      to="/login?redirect=%2Fapp%2Fmotorist%2Frequests%3Fnew%3D1"
                    >
                      <span>Request roadside help</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      className="inline-flex min-h-12 items-center rounded-2xl border border-slate-600 bg-chassis-soft px-6 py-3 text-sm font-semibold text-porcelain no-underline transition-[background-color,border-color] duration-150 hover:border-slate-400 hover:bg-slate-800"
                      to="/register"
                    >
                      Create free account
                    </Link>
                  </>
                )}
              </div>

              <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-slate-800 pt-5 text-xs text-slate-300">
                {TRUST_CAPABILITIES.map((cap) => (
                  <span key={cap} className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                    <span>{cap}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-slate-700/80 bg-chassis-soft shadow-[0_28px_64px_-20px_rgba(0,0,0,0.75)]">
                <img
                  alt="Isometric 3D illustration of a roadside sedan under a glass telemetry plane connected by precision dispatch beams"
                  className="block aspect-[16/9] w-full object-cover"
                  height="720"
                  src={hero3dArtwork}
                  width="1280"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-chassis/95 px-4 py-3 text-[11px] text-slate-200 backdrop-blur-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Lock className="h-3.5 w-3.5 text-[#34D399]" />
                    <span>Quote Approval Gate Active</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-crimson" />
                    <span>Google, GitHub, Facebook &amp; Email Auth</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Architecture & Service Triage */}
        <HomeBentoSection
          authStatus={status}
          categories={categories}
          profile={profile}
        />

        {/* Interactive 4-Phase Request Lifecycle Preview */}
        <HomeWorkflowPreview />

        {/* Role-Isolated Workspaces */}
        <section
          aria-labelledby="workspaces-heading"
          className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
          id="workspaces"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-crimson">
                Dedicated Portals
              </p>
              <h2
                className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis sm:text-4xl"
                id="workspaces-heading"
              >
                Role-isolated workspaces
              </h2>
              <p className="mt-2 max-w-[58ch] text-sm leading-6 text-ink-muted">
                Authorization is enforced directly inside PostgreSQL triggers
                and Row Level Security—never by client-side UI alone.
              </p>
            </div>
            <Link
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-chassis no-underline hover:text-crimson"
              to={status === 'authenticated' ? workspaceRoute : '/login'}
            >
              <span>
                {status === 'authenticated' ? 'Go to workspace' : 'Sign in'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {WORKSPACE_PORTALS.map((portal) => (
              <div
                key={portal.id}
                className="roadix-bento-card flex flex-col justify-between overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-[var(--shadow-card)]"
              >
                <div>
                  <div className={`h-1.5 w-full ${portal.barClass}`} />
                  <div className="p-6">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border ${portal.accentClasses}`}
                    >
                      {portal.icon}
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold tracking-[-0.015em] text-chassis">
                      {portal.title}
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {portal.capabilities.map((line) => (
                        <li
                          key={line}
                          className="flex items-start gap-2 text-xs leading-5 text-ink-muted"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cat-fuel" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="border-t border-border-subtle bg-porcelain/70 px-6 py-4">
                  <Link
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-chassis no-underline hover:text-crimson"
                    to={portal.route}
                  >
                    <span>Access {portal.title}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* 999 Emergency Distinction */}
          <aside
            aria-label="National emergency service distinction"
            className="mt-8 flex flex-col justify-between gap-4 rounded-3xl border border-crimson-border bg-crimson-soft/75 p-6 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-crimson text-white">
                <PhoneAlertIcon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-sm font-bold text-chassis">
                  Life-threatening emergency in Bangladesh?
                </h3>
                <p className="mt-0.5 text-xs leading-5 text-chassis-soft">
                  ROADIX handles mechanical roadside breakdowns and towing
                  requests. For collisions, fire, crime, or medical trauma, dial
                  National Emergency Service immediately.
                </p>
              </div>
            </div>
            <a
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-crimson px-5 py-2.5 text-xs font-bold text-white no-underline hover:bg-crimson-hover"
              href="tel:999"
            >
              <PhoneAlertIcon className="h-4 w-4" />
              <span className="tabular-nums">Call 999 Directly</span>
            </a>
          </aside>
        </section>

        {/* FAQ */}
        <HomeFaqSection />

        {/* Closing CTA Band */}
        <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="roadix-ops-grid relative overflow-hidden rounded-3xl border border-slate-800 bg-chassis px-6 py-10 text-white shadow-[var(--shadow-card-hover)] sm:px-10 sm:py-12">
            <div
              aria-hidden="true"
              className="roadix-hero-glow pointer-events-none absolute inset-0"
            />
            <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-white sm:text-3xl">
                  Ready to open your ROADIX workspace?
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  Sign in with Google, GitHub, Facebook, or Email to manage
                  vehicles, submit assistance requests, or join as a verified
                  mechanic unit.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-crimson px-6 py-3 text-sm font-semibold text-white no-underline shadow-[var(--shadow-cta)] hover:bg-crimson-hover"
                  to={status === 'authenticated' ? workspaceRoute : '/register'}
                >
                  <span>
                    {status === 'authenticated'
                      ? 'Go to my workspace'
                      : 'Create account'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {status !== 'authenticated' && (
                  <Link
                    className="inline-flex min-h-12 items-center rounded-2xl border border-slate-600 bg-chassis-soft px-6 py-3 text-sm font-semibold text-white no-underline hover:bg-slate-800"
                    to="/login"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
