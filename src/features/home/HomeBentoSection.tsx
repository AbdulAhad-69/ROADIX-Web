import { Link } from 'react-router'
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Layers,
  Lock,
  ShieldCheck,
} from 'lucide-react'
import cutawayArtwork from '../../assets/roadix-diagnostics-cutaway.webp'
import quotePrecisionArtwork from '../../assets/roadix-quote-precision.webp'
import { ServiceCategoryIcon } from '../../components/ui/index.ts'
import {
  SERVICE_CATEGORY_STYLES,
  type ServiceCategoryTokenKey,
} from '../../design-system/tokens.ts'
import type { ServiceCategoryRow } from '../app-data/roadixApi.ts'
import type { AuthStatus, UserProfile } from '../auth/types.ts'
import { getDefaultRouteForRole } from '../auth/validation.ts'
import {
  BREAKDOWN_CATEGORIES,
  VEHICLE_TYPES,
} from '../motorist-intake/types.ts'

export function HomeBentoSection({
  categories,
  authStatus,
  profile,
}: {
  categories: ServiceCategoryRow[]
  authStatus: AuthStatus
  profile: UserProfile | null
}) {
  const displayCategories =
    categories.length > 0
      ? categories.map((cat) => ({
          id: cat.id as ServiceCategoryTokenKey,
          label: cat.label,
          description: cat.description,
        }))
      : BREAKDOWN_CATEGORIES.map((cat) => ({
          id: cat.id,
          label: cat.label,
          description: cat.hint,
        }))

  function resolveCategoryHref(categoryId: string): string {
    const motoristTarget = `/app/motorist/requests?new=1&category=${encodeURIComponent(categoryId)}`
    if (authStatus === 'authenticated' && profile) {
      if (profile.role === 'motorist' && !profile.mechanicProfile) {
        return motoristTarget
      }
      return getDefaultRouteForRole(profile)
    }
    return `/login?redirect=${encodeURIComponent(motoristTarget)}`
  }

  return (
    <section
      aria-labelledby="capabilities-heading"
      className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      id="capabilities"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-crimson">
            Platform Architecture
          </p>
          <h2
            className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis sm:text-4xl"
            id="capabilities-heading"
          >
            Built for stressful roadside moments
          </h2>
          <p className="mt-2.5 max-w-[58ch] text-sm leading-6 text-ink-muted sm:text-base">
            Every fault category, quotation version, and role permission follows
            strict engineering boundaries—from motorist intake to database audit.
          </p>
        </div>

        <Link
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-strong bg-white px-4 py-2 text-xs font-semibold text-chassis no-underline shadow-2xs transition-colors hover:bg-porcelain"
          to="/app"
        >
          <span>Open console</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-9 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Bento 1: 6-Category Triage */}
        <div className="roadix-bento-card flex flex-col justify-between rounded-3xl border border-border-subtle bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-porcelain px-3 py-1 text-[11px] font-semibold text-chassis-soft">
                <Layers className="h-3.5 w-3.5 text-crimson" />
                <span>Direct Request Routing</span>
              </span>
              <span className="text-xs font-medium text-ink-subtle">
                Select a fault to start
              </span>
            </div>

            <h3 className="mt-4 font-display text-xl font-extrabold tracking-[-0.02em] text-chassis">
              Six structured roadside categories
            </h3>
            <p className="mt-1.5 text-xs leading-5 text-ink-muted sm:text-sm">
              Choose an issue type to jump directly into the Motorist intake
              drawer with that category preselected.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {displayCategories.map((cat) => {
                const style =
                  SERVICE_CATEGORY_STYLES[cat.id] ?? SERVICE_CATEGORY_STYLES.other
                return (
                  <Link
                    key={cat.id}
                    className="group flex items-start gap-3 rounded-2xl border border-border-subtle bg-porcelain/75 p-3.5 no-underline transition-[border-color,background-color,box-shadow,transform] duration-150 hover:border-border-strong hover:bg-white hover:shadow-xs active:scale-[0.99]"
                    to={resolveCategoryHref(cat.id)}
                  >
                    <span
                      className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${style.iconBoxClasses}`}
                    >
                      <ServiceCategoryIcon
                        category={style.key}
                        className="h-4 w-4"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-1 font-display text-xs font-bold text-chassis">
                        <span className="truncate">{cat.label}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-chassis" />
                      </span>
                      <span className="mt-0.5 block line-clamp-2 text-[11px] leading-4 text-ink-muted">
                        {cat.description}
                      </span>
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>

        {/* Bento 2: Itemized Quote Gate */}
        <div className="roadix-bento-card flex flex-col justify-between overflow-hidden rounded-3xl border border-border-subtle bg-white shadow-[var(--shadow-card)] lg:col-span-5">
          <div className="p-6 sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cat-fuel-border bg-cat-fuel-soft px-3 py-1 text-[11px] font-semibold text-cat-fuel-ink">
              <Lock className="h-3.5 w-3.5" />
              <span>PostgreSQL Approval Gate</span>
            </span>

            <h3 className="mt-4 font-display text-xl font-extrabold tracking-[-0.02em] text-chassis">
              No silent repairs. Approve every BDT total first.
            </h3>
            <p className="mt-2 text-xs leading-5 text-ink-muted sm:text-sm">
              Mechanics submit itemized labor, parts, and service fee lines.
              Prior versions stay immutable whenever a motorist requests a
              revision.
            </p>
          </div>

          <div className="relative border-t border-border-subtle bg-porcelain">
            <img
              alt="Precision diagnostic tools and verification seal illustrating transparent quote approval"
              className="block h-56 w-full object-cover object-center"
              height="840"
              loading="lazy"
              src={quotePrecisionArtwork}
              width="1120"
            />
          </div>
        </div>

        {/* Bento 3: Light Identity & RLS Security Card */}
        <div className="roadix-bento-card flex flex-col justify-between rounded-3xl border border-border-subtle bg-gradient-to-br from-white via-cat-tire-soft/40 to-cat-fuel-soft/35 p-6 text-chassis shadow-[var(--shadow-card)] sm:p-8 lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cat-tire-border bg-white px-3 py-1 text-[11px] font-semibold text-cat-tire-ink shadow-2xs">
              <KeyRound className="h-3.5 w-3.5" />
              <span>PKCE OAuth &amp; Row Level Security</span>
            </span>

            <h3 className="mt-4 font-display text-xl font-extrabold tracking-[-0.02em] text-chassis">
              Multi-provider sign-in with database-enforced isolation
            </h3>
            <p className="mt-2 text-xs leading-5 text-ink-muted sm:text-sm">
              Authenticate via Google, GitHub, Facebook, or Email/Password.
              Database triggers guarantee clients can never self-assign admin or
              verified mechanic privileges.
            </p>
          </div>

          <ul className="mt-6 space-y-2.5 border-t border-border-subtle pt-5 text-xs font-medium text-chassis-soft">
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cat-fuel" />
              <span>Force-enabled PostgreSQL RLS on every application table</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cat-fuel" />
              <span>OAuth account metadata sync and profile self-healing</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cat-fuel" />
              <span>Immutable admin audit trail on role &amp; dispatch overrides</span>
            </li>
          </ul>
        </div>

        {/* Bento 4: Vehicle Classes & Cutaway Inspection */}
        <div className="roadix-bento-card grid grid-cols-1 overflow-hidden rounded-3xl border border-border-subtle bg-white shadow-[var(--shadow-card)] sm:grid-cols-12 lg:col-span-7">
          <div className="flex flex-col justify-between p-6 sm:col-span-6 sm:p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cat-tire-border bg-cat-tire-soft px-3 py-1 text-[11px] font-semibold text-cat-tire-ink">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Supported Fleet Profiles</span>
              </span>

              <h3 className="mt-4 font-display text-xl font-extrabold tracking-[-0.02em] text-chassis">
                Vehicle-aware triage before dispatch
              </h3>
              <p className="mt-2 text-xs leading-5 text-ink-muted">
                Save primary vehicles in your garage or pick the vehicle type at
                intake so responding mechanics arrive equipped.
              </p>
            </div>

            <ul className="mt-5 space-y-2.5 border-t border-border-subtle pt-4">
              {VEHICLE_TYPES.map((vt) => (
                <li key={vt.id} className="text-xs">
                  <span className="font-display font-bold text-chassis">
                    {vt.label}
                  </span>
                  <span className="block text-[11px] text-ink-muted">
                    {vt.hint}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-border-subtle bg-porcelain sm:col-span-6 sm:border-l sm:border-t-0">
            <img
              alt="Technical automotive mechanical cutaway illustrating subsystem diagnostics"
              className="block h-full min-h-56 w-full object-cover object-center"
              height="840"
              loading="lazy"
              src={cutawayArtwork}
              width="1120"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
