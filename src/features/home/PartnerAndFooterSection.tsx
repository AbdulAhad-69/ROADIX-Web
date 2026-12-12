"use client";

import Image from "next/image";
import Link from "next/link";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { GlitchText } from "@/components/ui/glitch-text";

interface PartnerAndFooterSectionProps {
  isAuthenticated: boolean;
}

export function PartnerAndFooterSection({
  isAuthenticated,
}: PartnerAndFooterSectionProps) {
  const sosHref = isAuthenticated ? "/sos" : "/login?next=%2Fsos";
  // shortcut: route signed-in mechanic CTA to /sos until Step 9 implements /mechanic.
  const mechanicHref = isAuthenticated ? "/sos" : "/register?role=mechanic";

  return (
    <div id="mechanics" className="bg-white">
      {/* Mechanic Partner Hairline Band */}
      <section className="border-b border-border px-5 py-16 sm:px-10 lg:px-14 lg:py-20">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs font-medium tracking-[0.12em] text-roadix-red uppercase">
              [ 05 {"//"} MECHANIC NETWORK ]
            </p>
            <h2 className="font-display text-3xl leading-[1.12] font-semibold tracking-[-0.025em] text-roadix-navy-deep sm:text-[2.15rem]">
              Operate on a verified dispatch corridor
            </h2>
            <p className="text-[15px] leading-[1.68] tracking-[-0.005em] text-muted-foreground">
              Register your roadside workshop or recovery fleet, pass operations
              verification, control online duty status, and send itemized BDT quotes.
            </p>
          </div>

          <div className="shrink-0">
            <ChamferButton
              label={isAuthenticated ? "OPEN MECHANIC PORTAL" : "APPLY AS MECHANIC"}
              href={mechanicHref}
              variant="navy"
            />
          </div>
        </div>
      </section>

      {/* Editorial Closing Footer with Seamless Halftone Expressway Fade */}
      <footer className="bg-white">
        <div className="grid gap-10 px-5 pt-16 pb-8 sm:px-10 lg:grid-cols-12 lg:px-14 lg:pt-20">
          <div className="space-y-6 lg:col-span-7">
            <h2 className="max-w-lg font-display text-3xl leading-[1.14] font-medium tracking-[-0.025em] text-roadix-navy-deep sm:text-4xl">
              ROADIX is built for high-trust roadside rescue across Bangladesh.
            </h2>
            <ChamferButton
              label="REQUEST EMERGENCY SOS"
              href={sosHref}
              variant="emergency"
            />
          </div>

          <div className="grid grid-cols-2 gap-8 lg:col-span-5">
            <div className="space-y-3">
              <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-navy/55 uppercase">
                [ PLATFORM ]
              </p>
              <ul className="space-y-2.5 font-mono text-xs font-medium tracking-[0.09em] text-roadix-navy uppercase">
                <li>
                  <a href="#hero" className="transition-colors hover:text-roadix-red">
                    <GlitchText text="Overview" />
                  </a>
                </li>
                <li>
                  <a href="#mission" className="transition-colors hover:text-roadix-red">
                    <GlitchText text="What We Do" />
                  </a>
                </li>
                <li>
                  <a href="#services" className="transition-colors hover:text-roadix-red">
                    <GlitchText text="Services" />
                  </a>
                </li>
                <li>
                  <a href="#dispatch" className="transition-colors hover:text-roadix-red">
                    <GlitchText text="How It Works" />
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-navy/55 uppercase">
                [ ACCESS ]
              </p>
              <ul className="space-y-2.5 font-mono text-xs font-medium tracking-[0.09em] text-roadix-navy uppercase">
                <li>
                  <Link href="/login" className="transition-colors hover:text-roadix-red">
                    <GlitchText text="Sign In" />
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="transition-colors hover:text-roadix-red">
                    <GlitchText text="Create Account" />
                  </Link>
                </li>
                <li>
                  <Link href={mechanicHref} className="transition-colors hover:text-roadix-red">
                    <GlitchText text="Mechanic Portal" />
                  </Link>
                </li>
                <li>
                  <Link href={sosHref} className="text-roadix-red hover:underline">
                    <GlitchText text="Emergency SOS" />
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Seamless Nano Banana Halftone Expressway Visual + Bottom Legal Bar */}
        <div className="relative overflow-hidden bg-roadix-navy-deep">
          <div className="relative aspect-16/7 min-h-[220px] w-full">
            <Image
              src="/images/footer-corridor.jpg"
              alt="ROADIX expressway night corridor with signal-red route streaks"
              fill
              sizes="100vw"
              className="object-cover object-bottom"
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white to-transparent" />
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 bg-roadix-navy-deep/95 px-5 py-4 font-mono text-[11px] tracking-[0.08em] text-blue-100/80 uppercase sm:px-10 lg:px-14">
            <span>COPYRIGHT © 2026 ROADIX WEB</span>
            <span>DHAKA, BANGLADESH · 60-30-10 ARCHITECTURAL EDITION</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
