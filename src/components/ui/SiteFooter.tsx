import RoadixMark from '../../../02_BRANDING_AND_ASSETS/logos/roadix-mark.png'
import { PhoneAlertIcon, ShieldCheckIcon } from './Icons.tsx'

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border-subtle bg-surface">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-12 lg:px-8">
        <div className="md:col-span-5">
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
          <p className="mt-3 max-w-[44ch] text-sm leading-6 text-ink-muted">
            Help when the road doesn&apos;t. Emergency-first roadside assistance
            and mechanic dispatch platform foundation for Bangladesh.
          </p>
        </div>

        <div className="md:col-span-4">
          <h2 className="font-display text-sm font-bold text-chassis">
            Current milestone boundary
          </h2>
          <p className="mt-2.5 text-xs leading-5 text-ink-muted">
            Front-end design system and local request-intake prototype only.
            Supabase, maps, geolocation, authentication, photo uploads,
            dispatch, notifications, and payments are not connected.
          </p>
          <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-cat-fuel-ink">
            <ShieldCheckIcon className="h-4 w-4 shrink-0" />
            <span>Self-hosted fonts · zero external trackers</span>
          </div>
        </div>

        <div className="md:col-span-3" id="emergency-safety">
          <h2 className="font-display text-sm font-bold text-chassis">
            Life-threatening emergency
          </h2>
          <p className="mt-2.5 text-xs leading-5 text-ink-muted">
            For highway accidents, crime, fire, or urgent medical emergencies in
            Bangladesh, contact National Emergency Service directly.
          </p>
          <a
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-crimson-border bg-crimson-soft px-3.5 py-2 text-xs font-bold text-crimson-hover transition-[background-color,color] duration-150 hover:bg-crimson hover:text-white"
            href="tel:999"
          >
            <PhoneAlertIcon className="h-4 w-4" />
            <span className="tabular-nums">Dial 999 directly</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
