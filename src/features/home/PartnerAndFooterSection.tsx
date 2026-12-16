"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useSmoothScroll } from "@/components/motion/MotionProvider";
import { ScrollReveal } from "@/components/motion/Reveal";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { GlitchText } from "@/components/ui/glitch-text";

interface PartnerAndFooterSectionProps {
  isAuthenticated: boolean;
}

const platformLinks = [
  { href: "#hero", label: "Overview" },
  { href: "#mission", label: "What We Do" },
  { href: "#services", label: "Services" },
  { href: "#dispatch", label: "How It Works" },
] as const;

export function PartnerAndFooterSection({
  isAuthenticated,
}: PartnerAndFooterSectionProps) {
  const { scrollToTarget } = useSmoothScroll();
  const footerVisualRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: footerVisualRef,
    offset: ["start end", "end end"],
  });
  const corridorY = useTransform(scrollYProgress, [0, 1], ["-8%", "0%"]);

  const sosHref = isAuthenticated ? "/sos" : "/login?next=%2Fsos";
  // shortcut: route signed-in mechanic CTA to /sos until Step 9 implements /mechanic.
  const mechanicHref = isAuthenticated ? "/sos" : "/register?role=mechanic";

  return (
    <div id="mechanics" className="bg-white">
      {/* Mechanic Partner Hairline Band with Subtle Corridor Sweep */}
      <section className="bg-blueprint-grid relative overflow-hidden border-b border-border bg-white px-5 py-16 sm:px-10 lg:px-14 lg:py-20">
        <div
          aria-hidden="true"
          className="animate-corridor-sweep pointer-events-none absolute inset-y-0 left-0 hidden w-1/3 bg-gradient-to-r from-transparent via-roadix-red/8 to-transparent lg:block"
        />

        <ScrollReveal
          y={20}
          className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center"
        >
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
        </ScrollReveal>
      </section>

      {/* Editorial Closing Footer with Kinetic Left-Bar Hover Links & Parallax Halftone Corridor */}
      <footer className="bg-white">
        <ScrollReveal
          y={22}
          className="grid gap-10 px-5 pt-16 pb-8 sm:px-10 lg:grid-cols-12 lg:px-14 lg:pt-20"
        >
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
                {platformLinks.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToTarget(item.href, { duration: 1.0 });
                      }}
                      className="group relative inline-flex items-center pl-0 transition-all duration-200 hover:pl-3 hover:text-roadix-red"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute left-0 h-3 w-[2px] scale-y-0 bg-roadix-red transition-transform duration-200 group-hover:scale-y-100"
                      />
                      <GlitchText text={item.label} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-navy/55 uppercase">
                [ ACCESS ]
              </p>
              <ul className="space-y-2.5 font-mono text-xs font-medium tracking-[0.09em] text-roadix-navy uppercase">
                {[
                  { href: "/login", label: "Sign In", red: false },
                  { href: "/register", label: "Create Account", red: false },
                  { href: mechanicHref, label: "Mechanic Portal", red: false },
                  { href: sosHref, label: "Emergency SOS", red: true },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className={`group relative inline-flex items-center pl-0 transition-all duration-200 hover:pl-3 ${
                        item.red
                          ? "font-semibold text-roadix-red hover:underline"
                          : "hover:text-roadix-red"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute left-0 h-3 w-[2px] scale-y-0 bg-roadix-red transition-transform duration-200 group-hover:scale-y-100"
                      />
                      <GlitchText text={item.label} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </ScrollReveal>

        {/* Seamless Parallax Nano Banana Halftone Expressway Visual + Legal Bar */}
        <div
          ref={footerVisualRef}
          className="relative overflow-hidden bg-roadix-navy-deep"
        >
          <div className="relative aspect-16/7 min-h-[220px] w-full overflow-hidden">
            <motion.div
              style={{ y: corridorY }}
              className="relative h-[112%] w-full will-change-transform"
            >
              <Image
                src="/images/footer-corridor.jpg"
                alt="ROADIX expressway night corridor with signal-red route streaks"
                fill
                sizes="100vw"
                className="object-cover object-bottom"
              />
            </motion.div>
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
