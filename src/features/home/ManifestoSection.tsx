"use client";

import { useRef } from "react";
import { ShieldCheck, Wallet, Wrench } from "lucide-react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import {
  InteractiveSurface,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { Badge } from "@/components/ui/badge";

const manifestoWords: ReadonlyArray<{ text: string; highlight?: boolean }> = [
  { text: "We" },
  { text: "replace" },
  { text: "roadside" },
  { text: "guesswork" },
  { text: "with" },
  { text: "verified" },
  { text: "mechanics," },
  { text: "exact" },
  { text: "map" },
  { text: "pinning," },
  { text: "and" },
  { text: "a" },
  { text: "clear", highlight: true },
  { text: "upfront", highlight: true },
  { text: "price", highlight: true },
  { text: "before" },
  { text: "any" },
  { text: "repair" },
  { text: "starts." },
];

const promises = [
  {
    icon: Wallet,
    headline: "৳0 Hidden Fees",
    title: "No surprise charges",
    detail:
      "You see the full itemized BDT quote first and must approve it before repair work begins.",
    accentBar: "bg-roadix-red",
    surfaceClass: "border-roadix-red/18 bg-white",
    medallionClass: "bg-roadix-red-soft text-roadix-red border border-roadix-red/20",
    pillText: "Quote approval gate",
  },
  {
    icon: Wrench,
    headline: "6 Breakdowns",
    title: "Common emergencies covered",
    detail:
      "Battery jump-starts, flat tires, engine overheating, out of fuel, towing, and mechanical faults.",
    accentBar: "bg-roadix-navy",
    surfaceClass: "border-roadix-navy/15 bg-white",
    medallionClass: "bg-roadix-navy-soft text-roadix-navy border border-roadix-navy/15",
    pillText: "Cars, bikes & vans",
  },
  {
    icon: ShieldCheck,
    headline: "100% Checked",
    title: "Verified mechanics only",
    detail:
      "Every partner workshop is reviewed and approved by our team before taking roadside requests.",
    accentBar: "bg-status-success-ink",
    surfaceClass: "border-border bg-white",
    medallionClass: "bg-roadix-navy text-white border border-roadix-navy",
    pillText: "Vetted workshops",
  },
] as const;

function ScrubbedWord({
  word,
  highlight,
  progress,
  range,
  reducedMotion,
}: {
  word: string;
  highlight?: boolean;
  progress: MotionValue<number>;
  range: [number, number];
  reducedMotion: boolean;
}) {
  const opacity = useTransform(progress, range, [0.35, 1]);

  return (
    <motion.span
      style={reducedMotion ? { opacity: 1 } : { opacity }}
      className={`inline-block will-change-[opacity] ${
        highlight ? "text-roadix-red" : ""
      }`}
    >
      {word}
    </motion.span>
  );
}

export function ManifestoSection() {
  const containerRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.92", "start 0.3"],
  });

  return (
    <section
      ref={containerRef}
      id="mission"
      className="relative overflow-hidden border-b border-border/80 bg-gradient-to-b from-white via-[#F8FAFC]/75 to-white px-5 py-16 sm:px-10 lg:px-14 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-72 w-72 rounded-full bg-roadix-navy-soft/55 blur-3xl"
      />

      <div className="relative z-10">
        <ScrollReveal y={14}>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="space-y-4 lg:col-span-4">
              <Badge variant="softRed" dot>
                Why ROADIX
              </Badge>
              <p className="text-base leading-[1.65] text-slate-700">
                Built for busy city traffic, late-night highway breakdowns, and
                honest, upfront roadside pricing across Bangladesh.
              </p>
              <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-semibold text-roadix-navy shadow-soft-xs">
                <ShieldCheck className="h-4 w-4 text-roadix-red" aria-hidden="true" />
                <span>Every repair starts only after your approval</span>
              </div>
            </div>

            <div className="lg:col-span-8">
              <h2 className="flex flex-wrap gap-x-[0.26em] font-display text-2xl leading-[1.2] font-bold tracking-[-0.025em] text-roadix-navy-deep sm:text-[2.15rem] lg:text-[2.5rem]">
                {manifestoWords.map((item, idx) => {
                  const start = (idx / manifestoWords.length) * 0.85;
                  const end = Math.min(1, start + 0.16);
                  return (
                    <ScrubbedWord
                      key={`${item.text}-${idx}`}
                      word={item.text}
                      highlight={item.highlight}
                      progress={scrollYProgress}
                      range={[start, end]}
                      reducedMotion={prefersReducedMotion}
                    />
                  );
                })}
              </h2>
            </div>
          </div>
        </ScrollReveal>

        {/* Architectural Guarantee Columns with Top Accent Bars & Concentric Medallions */}
        <StaggerGroup
          staggerDelay={0.07}
          className="mt-12 grid gap-5 sm:grid-cols-3 lg:gap-6"
        >
          {promises.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.title} className="h-full">
                <InteractiveSurface className="h-full">
                  <div
                    className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-6 shadow-soft-sm transition-shadow duration-200 hover:shadow-soft-md ${item.surfaceClass}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 top-0 h-1 ${item.accentBar}`}
                    />
                    <div>
                      <div className="flex items-center justify-between gap-3 pt-1">
                        <span
                          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] ${item.medallionClass}`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="rounded-full bg-surface-subtle px-2.5 py-1 text-[11px] font-semibold text-roadix-navy">
                          {item.pillText}
                        </span>
                      </div>

                      <p className="mt-5 font-display text-2xl font-bold tracking-[-0.025em] text-roadix-navy-deep">
                        {item.headline}
                      </p>
                      <h3 className="mt-1 font-sans text-base font-semibold text-roadix-navy">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-[1.6] text-slate-600">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </InteractiveSurface>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
