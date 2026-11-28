import heroArtwork from '../../assets/roadix-hero-expressway.webp'
import {
  ArrowRightIcon,
  Button,
  PhoneAlertIcon,
  PrototypeNotice,
  ShieldCheckIcon,
} from '../../components/ui/index.ts'

export interface HeroSectionProps {
  onStartRequest: () => void
  onBrowseServices: () => void
}

export function HeroSection({
  onStartRequest,
  onBrowseServices,
}: HeroSectionProps) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-porcelain pb-12 pt-8 sm:pb-16 sm:pt-12 lg:pb-20 lg:pt-14"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <h1
              className="font-display text-4xl font-extrabold leading-[1.08] tracking-[-0.035em] text-chassis sm:text-5xl lg:text-[3.35rem]"
              id="hero-heading"
            >
              Roadside help when the road doesn&apos;t.
            </h1>

            <p className="mt-5 max-w-[54ch] text-base leading-7 text-ink-muted sm:text-lg sm:leading-8">
              ROADIX is an emergency-first roadside assistance and mechanic
              dispatch platform designed for Bangladesh—built for fast guest
              intake, appropriate nearby matching, and itemized quote approval
              before repair starts.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                className="min-h-13 px-7"
                onClick={onStartRequest}
                trailingIcon={<ArrowRightIcon className="h-4 w-4" />}
                variant="emergency"
              >
                Start roadside request
              </Button>
              <Button
                className="min-h-13"
                onClick={onBrowseServices}
                variant="secondary"
              >
                Explore 6 services
              </Button>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-4 border-t border-border-subtle pt-6 sm:grid-cols-2 sm:gap-6">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cat-fuel-soft text-cat-fuel">
                  <ShieldCheckIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-chassis">
                    Vehicle breakdown
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-ink-muted">
                    Start a guest request draft below with no upfront login
                    barrier.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-crimson-soft text-crimson">
                  <PhoneAlertIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-chassis">
                    Life-threatening danger
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-ink-muted">
                    Highway accident, fire, crime, or medical crisis:{' '}
                    <a
                      className="font-bold text-crimson-hover underline decoration-crimson/50 hover:text-crimson"
                      href="tel:999"
                    >
                      call 999 directly
                    </a>
                    .
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-[var(--shadow-card-hover)]">
              <img
                alt="Editorial architectural illustration of an urban expressway where a stopped sedan emits crimson roadside assistance signal arcs as a rapid-response mechanic van approaches"
                className="block aspect-[3/2] w-full object-cover"
                fetchPriority="high"
                height="854"
                src={heroArtwork}
                width="1280"
              />
            </div>

            <PrototypeNotice compact />
          </div>
        </div>
      </div>
    </section>
  )
}
