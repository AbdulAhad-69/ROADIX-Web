import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react'
import heroLightArtwork from '../../assets/roadix-hero-light.webp'
import {
  CarIcon,
  PhoneAlertIcon,
  Reveal,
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
  'PostgreSQL Force-RLS',
] as const

const PLATFORM_PILLARS = [
  {
    title: '6 Structured Faults',
    detail: 'Battery, puncture, engine, fuel, towing & mechanical triage.',
    icon: Layers,
    iconClasses: 'border-crimson-border bg-crimson-soft text-crimson',
  },
  {
    title: 'Admin-Verified Units',
    detail: 'Mechanics stay locked out of dispatch until approved.',
    icon: ShieldCheck,
    iconClasses: 'border-cat-battery-border bg-cat-battery-soft text-cat-battery-ink',
  },
  {
    title: 'Immutable Quote Gate',
    detail: 'Servicing cannot begin before motorist BDT approval.',
    icon: FileCheck2,
    iconClasses: 'border-cat-fuel-border bg-cat-fuel-soft text-cat-fuel-ink',
  },
  {
    title: 'Database Isolation',
    detail: 'Role boundaries enforced inside PostgreSQL RLS.',
    icon: Lock,
    iconClasses: 'border-cat-tire-border bg-cat-tire-soft text-cat-tire-ink',
  },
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
      'Submit location-specific roadside breakdown requests in seconds',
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
      <SiteHeader showSectionLinks />

      <main className="flex-1" id="main-content">
        {/* Light Architectural Hero */}
        <section className="roadix-light-grid relative overflow-hidden border-b border-border-subtle bg-gradient-to-b from-white via-porcelain to-porcelain">
          <div
            aria-hidden="true"
            className="roadix-light-mesh pointer-events-none absolute inset-0"
          />

          <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-20">
            <div className="lg:col-span-6">
              <StatusBadge tone={configStatus.configured ? 'ready' : 'prototype'}>
                {configStatus.configured
                  ? 'Live ROADIX-Web PostgreSQL & Auth'
                  : 'Supabase environment required'}
              </StatusBadge>

              <h1 className="mt-5 font-display text-4xl font-extrabold tracking-[-0.035em] text-chassis sm:text-5xl sm:leading-[1.06]">
                Roadside assistance,{' '}
                <span className="roadix-accent-gradient">
                  engineered for clarity.
                </span>
              </h1>

              <p className="mt-5 max-w-[52ch] text-base leading-7 text-ink-muted">
                Coordinated roadside dispatch connecting stranded motorists,
                admin-verified mechanics, and operations oversight—backed by
                PostgreSQL Row Level Security and locked itemized BDT
                quotations.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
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
                      className="inline-flex min-h-12 items-center rounded-2xl border border-border-strong bg-white px-6 py-3 text-sm font-semibold text-chassis no-underline shadow-2xs transition-[background-color,border-color] duration-150 hover:border-chassis/35 hover:bg-porcelain"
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
                      className="inline-flex min-h-12 items-center rounded-2xl border border-border-strong bg-white px-6 py-3 text-sm font-semibold text-chassis no-underline shadow-2xs transition-[background-color,border-color] duration-150 hover:border-chassis/35 hover:bg-porcelain"
                      to="/register"
                    >
                      Create free account
                    </Link>
                  </>
                )}
              </div>

              <div className="mt-8 grid grid-cols-1 gap-x-5 gap-y-2.5 border-t border-border-subtle pt-5 text-xs font-medium text-ink-muted sm:grid-cols-2">
                {TRUST_CAPABILITIES.map((cap) => (
                  <span key={cap} className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-cat-fuel" />
                    <span>{cap}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="roadix-card-interactive overflow-hidden rounded-[28px] border border-border-subtle bg-white p-2.5 shadow-[var(--shadow-elevated)]">
                <div className="overflow-hidden rounded-2xl border border-border-subtle bg-porcelain">
                  <img
                    alt="Isometric 3D daylight illustration of a stranded sedan and motorcycle connected to a rescue mechanic van and diagnostic checklist"
                    className="block aspect-[16/9] w-full object-cover"
                    height="720"
                    src={heroLightArtwork}
                    width="1280"
                  />
                </div>

                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-2xl border border-cat-fuel-border bg-cat-fuel-soft/60 px-3.5 py-2.5">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-cat-fuel-ink shadow-2xs">
                      <Lock className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-xs font-bold text-chassis">
                        Quote Approval Gate
                      </p>
                      <p className="text-[11px] leading-4 text-cat-fuel-ink">
                        Locked until approved
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-porcelain px-3.5 py-2.5">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-cat-tire-ink shadow-2xs">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-xs font-bold text-chassis">
                        Multi-Provider Auth
                      </p>
                      <p className="text-[11px] leading-4 text-ink-muted">
                        Email &amp; PKCE OAuth
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Pillar Trust Strip */}
          <div className="relative mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {PLATFORM_PILLARS.map((pillar) => {
                const Icon = pillar.icon
                return (
                  <div
                    key={pillar.title}
                    className="roadix-card-interactive flex items-start gap-3 rounded-2xl border border-border-subtle bg-white/95 p-4 shadow-2xs"
                  >
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${pillar.iconClasses}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-display text-xs font-bold text-chassis">
                        {pillar.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-4 text-ink-muted">
                        {pillar.detail}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Bento Architecture & Service Triage */}
        <Reveal>
          <HomeBentoSection
            authStatus={status}
            categories={categories}
            profile={profile}
          />
        </Reveal>

        {/* Interactive 4-Phase Request Lifecycle Preview */}
        <Reveal>
          <HomeWorkflowPreview />
        </Reveal>

        {/* Role-Isolated Workspaces */}
        <Reveal>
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
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-strong bg-white px-4 py-2 text-xs font-semibold text-chassis no-underline shadow-2xs transition-colors hover:bg-porcelain"
                to={status === 'authenticated' ? workspaceRoute : '/login'}
              >
                <span>
                  {status === 'authenticated' ? 'Go to workspace' : 'Sign in'}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {WORKSPACE_PORTALS.map((portal) => (
                <div
                  key={portal.id}
                  className="roadix-bento-card flex flex-col justify-between overflow-hidden rounded-3xl border border-border-subtle bg-white shadow-[var(--shadow-card)]"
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
                      className="group inline-flex items-center gap-1.5 text-xs font-bold text-chassis no-underline hover:text-crimson"
                      to={portal.route}
                    >
                      <span>Access {portal.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* 999 Emergency Distinction */}
            <aside
              aria-label="National emergency service distinction"
              className="mt-8 flex flex-col justify-between gap-4 rounded-3xl border border-crimson-border bg-gradient-to-r from-crimson-soft/90 via-white to-crimson-soft/70 p-6 shadow-2xs sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-crimson text-white shadow-xs">
                  <PhoneAlertIcon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold text-chassis">
                    Life-threatening emergency in Bangladesh?
                  </h3>
                  <p className="mt-0.5 text-xs leading-5 text-ink-muted">
                    ROADIX handles mechanical roadside breakdowns and towing
                    requests. For collisions, fire, crime, or medical trauma,
                    dial National Emergency Service immediately.
                  </p>
                </div>
              </div>
              <a
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-crimson px-5 py-2.5 text-xs font-bold text-white no-underline shadow-[var(--shadow-cta)] transition-[background-color] duration-150 hover:bg-crimson-hover"
                href="tel:999"
              >
                <PhoneAlertIcon className="h-4 w-4" />
                <span className="tabular-nums">Call 999 Directly</span>
              </a>
            </aside>
          </section>
        </Reveal>

        {/* FAQ */}
        <Reveal>
          <HomeFaqSection />
        </Reveal>

        {/* Closing Light CTA Band */}
        <Reveal>
          <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
            <div className="roadix-light-grid relative overflow-hidden rounded-3xl border border-border-subtle bg-gradient-to-br from-white via-crimson-soft/35 to-cat-tire-soft/45 px-6 py-10 text-chassis shadow-[var(--shadow-card)] sm:px-10 sm:py-12">
              <div
                aria-hidden="true"
                className="roadix-light-mesh pointer-events-none absolute inset-0"
              />
              <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div className="max-w-xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-white px-3 py-1 text-[11px] font-semibold text-chassis-soft shadow-2xs">
                    <ShieldCheck className="h-3.5 w-3.5 text-cat-fuel" />
                    <span>Ready in under 60 seconds</span>
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis sm:text-3xl">
                    Ready to open your ROADIX workspace?
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-ink-muted">
                    Create a Motorist account or submit a Mechanic onboarding
                    application using Email or OAuth—protected by PostgreSQL Row
                    Level Security.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-crimson px-6 py-3 text-sm font-semibold text-white no-underline shadow-[var(--shadow-cta)] transition-[background-color,transform] duration-150 hover:bg-crimson-hover active:scale-[0.985]"
                    to={status === 'authenticated' ? workspaceRoute : '/register'}
                  >
                    <span>
                      {status === 'authenticated'
                        ? 'Go to my workspace'
                        : 'Create free account'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {status !== 'authenticated' && (
                    <Link
                      className="inline-flex min-h-12 items-center rounded-2xl border border-border-strong bg-white px-6 py-3 text-sm font-semibold text-chassis no-underline shadow-2xs transition-[background-color,border-color] duration-150 hover:border-chassis/35 hover:bg-porcelain"
                      to="/login"
                    >
                      Sign in
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </section>
        </Reveal>
      </main>

      <SiteFooter />
    </div>
  )
}
