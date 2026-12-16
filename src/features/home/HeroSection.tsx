"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useSmoothScroll } from "@/components/motion/MotionProvider";
import { MaskReveal, ScrollReveal } from "@/components/motion/Reveal";
import { ChamferButton } from "@/components/ui/chamfer-button";

interface HeroSectionProps {
  isAuthenticated: boolean;
}

export function HeroSection({ isAuthenticated }: HeroSectionProps) {
  const { scrollToTarget } = useSmoothScroll();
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
      className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden border-b border-border bg-white px-5 py-6 sm:px-10 sm:py-8 lg:min-h-[calc(100svh-1.5rem)] lg:px-14 lg:py-9"
    >
      {/* Parallax Nano Banana Architectural Dispatch Artwork + Ambient Corridor Light Sweep */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="pointer-events-none absolute inset-0 z-0 will-change-transform"
      >
        <Image
          src="/images/hero-dispatch.jpg"
          alt="ROADIX architectural highway corridor and dispatch beacon trajectory"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 85vw"
          className="object-cover object-right-bottom opacity-85 sm:opacity-95"
        />
        {/* Subtle Red Architectural Corridor Light Sweep */}
        <div
          aria-hidden="true"
          className="animate-corridor-sweep hidden h-full w-1/3 bg-gradient-to-r from-transparent via-roadix-red/12 to-transparent lg:block"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/82 to-transparent lg:via-white/55" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/92 via-transparent to-white/95 lg:to-white/80" />
      </motion.div>

      {/* Top Static Corridor Telemetry Row (Factual Platform Metadata Only) */}
      <ScrollReveal
        immediate
        delay={0.04}
        y={10}
        className="relative z-10 flex flex-wrap items-start justify-between gap-4 border-b border-border/80 pb-4"
      >
        <div className="space-y-0.5">
          <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-navy uppercase">
            DHAKA CORRIDOR {"//"} ROADSIDE DISPATCH
          </p>
          <p className="font-mono text-[11px] tracking-[0.04em] text-muted-foreground">
            [ 23.8103° N · 90.4125° E · AUTHENTICATED NETWORK ]
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-navy uppercase">
          <span className="h-2 w-2 bg-roadix-red" aria-hidden="true" />
          <span>VERIFIED DISPATCH · 24/7 SOS</span>
        </div>
      </ScrollReveal>

      {/* Monumental Staggered Mask Reveal Headline */}
      <div className="relative z-10 my-auto py-6 lg:py-10">
        <h1 className="font-display text-[clamp(3.25rem,8.4vw,8rem)] leading-[1.04] font-medium tracking-[-0.035em] text-roadix-navy-deep">
          <MaskReveal immediate delay={0.08} duration={0.62}>
            Rescuing
          </MaskReveal>
          <MaskReveal
            immediate
            delay={0.18}
            duration={0.62}
            className="mt-1 sm:pl-[8%] lg:pl-[12%]"
          >
            momentum<span className="text-roadix-red">.</span>
          </MaskReveal>
        </h1>
      </div>

      {/* Bottom Lead Statement + Chamfered Actions + Quote Lock Spec */}
      <ScrollReveal
        immediate
        delay={0.28}
        y={16}
        className="relative z-10 flex flex-col justify-between gap-6 border-t border-border/80 pt-6 lg:flex-row lg:items-end"
      >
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
              onClick={() => scrollToTarget("#services", { duration: 1.0 })}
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
      </ScrollReveal>
    </section>
  );
}
