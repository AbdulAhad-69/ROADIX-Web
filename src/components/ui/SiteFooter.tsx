import { Link } from 'react-router'
import RoadixMark from '../../../02_BRANDING_AND_ASSETS/logos/roadix-mark.png'
import { PhoneAlertIcon, ShieldCheckIcon } from './Icons.tsx'

export function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle bg-surface">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-3">
            <img
              alt="ROADIX"
              className="h-8 w-8 object-contain"
              height="32"
              src={RoadixMark}
              width="32"
            />
            <span className="font-display text-base font-extrabold tracking-[-0.03em] text-chassis">
              ROADIX Web
            </span>
          </div>
          <p className="mt-3 max-w-[40ch] text-xs leading-6 text-ink-muted">
            Roadside breakdown intake, verified field mechanic dispatch, and
            itemized BDT quote approval engineered for motorists and rescue
            units.
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-cat-fuel-border bg-cat-fuel-soft px-3 py-1 text-[11px] font-semibold text-cat-fuel-ink">
            <ShieldCheckIcon className="h-3.5 w-3.5 shrink-0" />
            <span>PostgreSQL RLS &amp; PKCE Auth Enforced</span>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h2 className="font-display text-xs font-bold uppercase tracking-wider text-chassis">
            Platform
          </h2>
          <ul className="mt-3 space-y-2 text-xs font-medium text-ink-muted">
            <li>
              <a className="no-underline hover:text-chassis" href="/#capabilities">
                Capabilities
              </a>
            </li>
            <li>
              <a className="no-underline hover:text-chassis" href="/#workflow">
                How It Works
              </a>
            </li>
            <li>
              <a className="no-underline hover:text-chassis" href="/#workspaces">
                Role Workspaces
              </a>
            </li>
            <li>
              <a className="no-underline hover:text-chassis" href="/#faq">
                Frequently Asked
              </a>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className="font-display text-xs font-bold uppercase tracking-wider text-chassis">
            Workspaces &amp; Access
          </h2>
          <ul className="mt-3 space-y-2 text-xs font-medium text-ink-muted">
            <li>
              <Link className="no-underline hover:text-chassis" to="/app/motorist">
                Motorist Portal
              </Link>
            </li>
            <li>
              <Link className="no-underline hover:text-chassis" to="/app/mechanic">
                Field Mechanic Console
              </Link>
            </li>
            <li>
              <Link className="no-underline hover:text-chassis" to="/app/admin">
                Operations Command
              </Link>
            </li>
            <li>
              <Link className="no-underline hover:text-chassis" to="/login">
                Sign in
              </Link>
              {' · '}
              <Link className="no-underline hover:text-chassis" to="/register">
                Create account
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3" id="emergency-safety">
          <h2 className="font-display text-xs font-bold uppercase tracking-wider text-chassis">
            National Emergency (BD)
          </h2>
          <p className="mt-3 text-xs leading-5 text-ink-muted">
            ROADIX assists with mechanical breakdowns and towing. For highway
            collisions, crime, fire, or trauma, call National Emergency Service.
          </p>
          <a
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-crimson-border bg-crimson-soft px-3.5 py-2 text-xs font-bold text-crimson-hover no-underline transition-[background-color,color] duration-150 hover:bg-crimson hover:text-white"
            href="tel:999"
          >
            <PhoneAlertIcon className="h-4 w-4" />
            <span className="tabular-nums">Dial 999 directly</span>
          </a>
        </div>
      </div>

      <div className="border-t border-border-subtle bg-porcelain px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 text-[11px] text-ink-subtle">
          <span>ROADIX Web · Independent roadside assistance application</span>
          <span>Browser maps, NID uploads &amp; payments await product approval</span>
        </div>
      </div>
    </footer>
  )
}
