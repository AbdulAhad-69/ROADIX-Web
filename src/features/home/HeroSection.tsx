import Image from "next/image";
import { ChamferButton } from "@/components/ui/chamfer-button";

interface HeroSectionProps {
  isAuthenticated: boolean;
}

export function HeroSection({ isAuthenticated }: HeroSectionProps) {
  const sosHref = isAuthenticated ? "/sos" : "/login?next=%2Fsos";

  return (
    <section
      id="hero"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden border-b border-border bg-white px-5 py-7 sm:px-10 sm:py-10 lg:min-h-[calc(100svh-1.5rem)] lg:px-14 lg:py-12"
    >
      {/* Bespoke Nano Banana Architectural Dispatch Artwork */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <Image
          src="/images/hero-dispatch.jpg"
          alt="ROADIX architectural highway corridor and dispatch beacon trajectory"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 85vw"
          className="object-cover object-right-bottom opacity-85 sm:opacity-95"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/82 to-transparent lg:via-white/55" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/92 via-transparent to-white/95 lg:to-white/80" />
      </div>

      {/* Top HUD Telemetry Row */}
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-4 border-b border-border/80 pb-4">
        <div className="space-y-0.5">
          <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-navy uppercase">
            DHAKA CORRIDOR {"//"} ROADSIDE DISPATCH
          </p>
          <p className="font-mono text-[11px] tracking-[0.04em] text-muted-foreground">
            [ 23.8103° N · 90.4125° E · VERIFIED NETWORK ]
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-navy uppercase">
          <span
            className="h-2 w-2 bg-roadix-red shadow-[0_0_8px_rgba(220,38,38,0.6)]"
            aria-hidden="true"
          />
          <span>DISPATCH ACTIVE</span>
        </div>
      </div>

      {/* Monumental Staggered Display Headline */}
      <div className="relative z-10 my-auto py-12 lg:py-16">
        <h1 className="font-display text-[clamp(3.25rem,8.4vw,8rem)] leading-[0.94] font-medium tracking-[-0.035em] text-roadix-navy-deep">
          <span className="block">Rescuing</span>
          <span className="mt-1 block sm:pl-[8%] lg:pl-[12%]">
            momentum<span className="text-roadix-red">.</span>
          </span>
        </h1>
      </div>

      {/* Bottom Lead Statement + Chamfered Actions + Telemetry */}
      <div className="relative z-10 flex flex-col justify-between gap-6 border-t border-border/80 pt-6 lg:flex-row lg:items-end">
        <div className="max-w-xl space-y-5">
          <p className="text-base leading-[1.55] font-normal tracking-[-0.012em] text-roadix-navy sm:text-[1.2rem]">
            ROADIX connects stranded motorists with admin-verified mechanics and
            recovery trucks across Bangladesh — locking every BDT quote to your
            explicit approval before repair begins.
          </p>

          <div className="flex flex-wrap items-center gap-3.5">
            <ChamferButton
              label="REQUEST EMERGENCY SOS"
              href={sosHref}
              variant="emergency"
            />
            <ChamferButton
              label="EXPLORE SERVICES"
              href="#services"
              variant="outline-dark"
            />
          </div>
        </div>

        <div className="space-y-1 font-mono text-[11px] tracking-[0.08em] text-roadix-navy/80 uppercase lg:text-right">
          <p className="flex items-center gap-2 lg:justify-end">
            <span className="h-1.5 w-1.5 bg-roadix-red" aria-hidden="true" />
            <span>QUOTE GATE {"//"} LOCKED UNTIL APPROVED</span>
          </p>
          <p className="text-muted-foreground">
            [ AUTHENTICATED ACCESS · OSM PIN · 6 DISCIPLINES ]
          </p>
        </div>
      </div>
    </section>
  );
}
