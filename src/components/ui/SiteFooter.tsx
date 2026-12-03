import { Link } from 'react-router'
import RoadixMark from '../../../02_BRANDING_AND_ASSETS/logos/roadix-mark.png'
import { PhoneAlertIcon, ShieldCheckIcon } from './Icons.tsx'

export function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle bg-white">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4">
          <Link
            className="inline-flex items-center gap-3 no-underline"
            to="/"
          >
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
          </Link>
          <p className="mt-3 max-w-[40ch] text-xs leading-6 text-ink-muted">
            Coordinated roadside breakdown intake, verified field mechanic
            dispatch, and itemized BDT quotation approval built for Bangladesh
            corridors.
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-cat-fuel-border bg-cat-fuel-soft px-3 py-1 text-[11px] font-semibold text-cat-fuel-ink">
            <ShieldCheckIcon className="h-3.5 w-3.5 shrink-0" />
            <span>PostgreSQL Force-RLS &amp; PKCE Auth</span>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h2 className="font-display text-xs font-bold uppercase tracking-wider text-chassis">
            Platform
          </h2>
          <ul className="mt-3.5 space-y-2.5 text-xs font-medium text-ink-muted">
            <li>
              <a
                className="no-underline transition-colors hover:text-chassis"
                href="/#capabilities"
              >
                Capabilities
              </a>
            </li>
            <li>
              <a
                className="no-underline transition-colors hover:text-chassis"
                href="/#workflow"
              >
                How It Works
              </a>
            </li>
            <li>
              <a
                className="no-underline transition-colors hover:text-chassis"
                href="/#workspaces"
              >
                Role Workspaces
              </a>
            </li>
            <li>
              <a
                className="no-underline transition-colors hover:text-chassis"
                href="/#faq"
              >
                Frequently Asked
              </a>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className="font-display text-xs font-bold uppercase tracking-wider text-chassis">
            Workspaces &amp; Access
          </h2>
          <ul className="mt-3.5 space-y-2.5 text-xs font-medium text-ink-muted">
            <li>
              <Link
                className="no-underline transition-colors hover:text-chassis"
                to="/app/motorist"
              >
                Motorist Portal
              </Link>
            </li>
            <li>
              <Link
                className="no-underline transition-colors hover:text-chassis"
                to="/app/mechanic"
              >
                Field Mechanic Console
              </Link>
            </li>
            <li>
              <Link
                className="no-underline transition-colors hover:text-chassis"
                to="/app/admin"
              >
                Operations Command
              </Link>
            </li>
            <li>
              <Link
                className="no-underline transition-colors hover:text-chassis"
                to="/login"
              >
                Sign in
              </Link>
              {' · '}
              <Link
                className="no-underline transition-colors hover:text-chassis"
                to="/register"
              >
                Create account
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3" id="emergency-safety">
          <h2 className="font-display text-xs font-bold uppercase tracking-wider text-chassis">
            National Emergency (BD)
          </h2>
          <p className="mt-3.5 text-xs leading-5 text-ink-muted">
            ROADIX assists with mechanical breakdowns and towing. For highway
            collisions, crime, fire, or trauma, dial 999 directly.
          </p>
          <a
            className="mt-3.5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-crimson-border bg-crimson-soft px-3.5 py-2 text-xs font-bold text-crimson-hover no-underline transition-[background-color,color] duration-150 hover:bg-crimson hover:text-white"
            href="tel:999"
          >
            <PhoneAlertIcon className="h-4 w-4" />
            <span className="tabular-nums">Dial 999 directly</span>
          </a>
        </div>
      </div>

      <div className="border-t border-border-subtle bg-porcelain px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 text-[11px] text-ink-subtle">
          <span>ROADIX Web · Roadside Assistance &amp; Mechanic Dispatch</span>
          <span>Live maps, NID uploads &amp; payments await product approval</span>
        </div>
      </div>
    </footer>
  )
}
