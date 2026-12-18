"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowDown, PhoneCall, ShieldCheck } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { MagneticWrap } from "@/components/motion/MicroInteractions";
import { useSmoothScroll } from "@/components/motion/MotionProvider";
import {
  MaskReveal,
  ScrollReveal,
  StatusPulse,
} from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { ChamferButton } from "@/components/ui/chamfer-button";

interface HeroSectionProps {
  isAuthenticated: boolean;
}

const startSteps = [
  { number: "1", label: "Sign in safely" },
  { number: "2", label: "Pick problem & pin spot" },
  { number: "3", label: "Approve BDT quote first" },
] as const;

export function HeroSection({ isAuthenticated }: HeroSectionProps) {
  const { scrollToTarget } = useSmoothScroll();
  const prefersReducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);

  const sosHref = isAuthenticated ? "/sos" : "/login?next=%2Fsos";

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-between gap-8 overflow-hidden border-b border-border/80 bg-white px-5 py-6 sm:px-10 sm:py-8 lg:min-h-[calc(100svh-1.5rem)] lg:px-14 lg:py-9"
    >
      {/* Parallax Architectural Dispatch Artwork + High-Legibility Scrim */}
      <motion.div
        style={prefersReducedMotion ? { y: "0%", scale: 1 } : { y: bgY, scale: bgScale }}
        className="pointer-events-none absolute inset-0 z-0 will-change-transform"
      >
        <Image
          src="/images/hero-dispatch.jpg"
          alt="ROADIX roadside assistance highway scene in Bangladesh"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 85vw"
          className="object-cover object-right-bottom opacity-80 sm:opacity-90"
        />
        {!prefersReducedMotion ? (
          <div
            aria-hidden="true"
            className="animate-corridor-sweep hidden h-full w-1/3 bg-gradient-to-r from-transparent via-roadix-red/10 to-transparent lg:block"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/30 lg:via-white/65" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/25 to-white/95 lg:to-white/90" />
      </motion.div>

      {/* Top Frosted Trust & Availability Row */}
      <ScrollReveal
        immediate
        delay={0.02}
        duration={0.32}
        y={6}
        className="relative z-10 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="surface-frosted inline-flex items-center gap-2.5 rounded-full border border-border/90 px-3.5 py-1.5 shadow-soft-xs">
          <StatusPulse tone="red" size="sm" />
          <span className="font-sans text-xs font-semibold text-roadix-navy sm:text-sm">
            24/7 Roadside Assistance in Bangladesh
          </span>
        </div>

        <div className="surface-frosted inline-flex items-center gap-2 rounded-full border border-roadix-navy/15 px-3.5 py-1.5 font-sans text-xs font-semibold text-roadix-navy shadow-soft-xs sm:text-sm">
          <ShieldCheck className="h-4 w-4 shrink-0 text-roadix-red" aria-hidden="true" />
          <span>Verified Mechanics · Price Approved First</span>
        </div>
      </ScrollReveal>

      {/* Editorial Display Headline */}
      <div className="relative z-10 my-auto py-3 sm:py-5 lg:py-6">
        <p className="mb-3 font-sans text-xs font-semibold tracking-[0.14em] text-roadix-red uppercase sm:text-sm">
          Help when the road doesn&apos;t
        </p>
        <h1 className="font-display text-[clamp(2.85rem,7.5vw,6.85rem)] leading-[1.03] font-bold tracking-[-0.035em] text-roadix-navy-deep">
          <MaskReveal immediate delay={0.04} duration={0.42}>
            Rescuing
          </MaskReveal>
          <MaskReveal
            immediate
            delay={0.1}
            duration={0.42}
            className="mt-1 sm:pl-[4%] lg:pl-[5%]"
          >
            momentum<span className="text-roadix-red">.</span>
          </MaskReveal>
        </h1>
      </div>

      {/* Bottom Lead Statement + Instant Emergency Action + Concentric 3-Step Strip */}
      <ScrollReveal
        immediate
        delay={0.12}
        duration={0.35}
        y={8}
        className="relative z-10 pt-1"
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl space-y-5">
            <p className="text-base leading-[1.6] font-normal text-roadix-navy-deep sm:text-lg lg:text-xl">
              Car or bike broke down? Pin your spot, get matched with a verified
              mechanic, and approve the exact price before any repair starts.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <ChamferButton
                label="Request Roadside Help"
                href={sosHref}
                variant="emergency"
                size="lg"
                icon={<PhoneCall className="h-4 w-4" />}
              />
              <MagneticWrap>
                <ChamferButton
                  label="Pick Your Problem"
                  onClick={() =>
                    scrollToTarget("#services", {
                      duration: prefersReducedMotion ? 0 : 0.9,
                    })
                  }
                  variant="outline-dark"
                  size="lg"
                  icon={<ArrowDown className="h-4 w-4" />}
                />
              </MagneticWrap>
            </div>
          </div>

          <div className="surface-frosted rounded-2xl border border-border/90 p-4 shadow-soft-sm lg:max-w-md">
            <p className="font-sans text-xs font-semibold tracking-wide text-roadix-red uppercase">
              How it starts
            </p>
            <ol className="mt-2.5 grid gap-2.5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {startSteps.map((step) => (
                <li
                  key={step.number}
                  className="flex items-center gap-2.5 rounded-[11px] bg-white/75 px-2.5 py-2"
                >
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-roadix-navy font-mono text-xs font-semibold text-white shadow-soft-xs">
                    {step.number}
                  </span>
                  <span className="text-xs leading-snug font-semibold text-roadix-navy-deep">
                    {step.label}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
