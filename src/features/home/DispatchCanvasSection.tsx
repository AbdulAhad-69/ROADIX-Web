"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Check, MapPin, Pause, Play, ShieldCheck, Star, Wrench } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ROADIX_EASE, ScrollReveal } from "@/components/motion/Reveal";
import { GlitchText } from "@/components/ui/glitch-text";

const dispatchStages = [
  {
    code: "01",
    name: "Pin Location & Photos",
    summary:
      "Motorist signs in, confirms GPS or drags the OpenStreetMap pin to the exact roadside landmark, and attaches up to 3 diagnostic photos.",
    previewTag: "STAGE 01/04 · LOCATION & PHOTOS",
  },
  {
    code: "02",
    name: "Verified Mechanic Match",
    summary:
      "Only admin-verified mechanics who are online can inspect the open queue and atomically accept your roadside request.",
    previewTag: "STAGE 02/04 · VERIFIED MATCH",
  },
  {
    code: "03",
    name: "Itemized BDT Quote Lock",
    summary:
      "Mechanic enters labor, parts, and fees on arrival. Servicing remains server-locked until you explicitly approve the active quote.",
    previewTag: "STAGE 03/04 · QUOTE GATE",
  },
  {
    code: "04",
    name: "Sequential Rescue & Closure",
    summary:
      "Track arrival, servicing, and completion step by step, record settlement transparently, and submit a 1–5 star workshop rating.",
    previewTag: "STAGE 04/04 · TRACK & COMPLETE",
  },
] as const;

const quoteRows = [
  { type: "LABOR", label: "On-site thermal & pressure diagnostic", amount: "৳600" },
  { type: "PART", label: "Upper radiator hose & stainless clamp", amount: "৳750" },
  { type: "FEE", label: "Dhaka corridor dispatch fee", amount: "৳100" },
] as const;

const closureSteps = ["En Route", "Arrived", "Servicing", "Completed"] as const;

function StageOneVisual() {
  return (
    <motion.div
      key="stage-01"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: ROADIX_EASE }}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#f8fafc] p-5 sm:p-6"
    >
      {/* Subtle architectural map & highway backdrop */}
      <Image
        src="/images/hero-dispatch.jpg"
        alt="Dhaka corridor architectural map grid"
        fill
        sizes="(max-width: 1024px) 100vw, 55vw"
        className="object-cover object-center opacity-25"
      />
      <div className="bg-blueprint-grid pointer-events-none absolute inset-0 opacity-90" />

      {/* Center locking GPS pin reticle */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center">
        <div className="relative flex h-36 w-36 items-center justify-center">
          {/* Expanding signal rings */}
          <motion.span
            initial={{ scale: 0.55, opacity: 0.7 }}
            animate={{ scale: [0.6, 1.55], opacity: [0.65, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
            aria-hidden="true"
            className="absolute inset-4 border border-roadix-red"
          />
          <motion.span
            initial={{ scale: 0.55, opacity: 0.5 }}
            animate={{ scale: [0.6, 1.55], opacity: [0.5, 0] }}
            transition={{
              duration: 2.2,
              delay: 0.9,
              repeat: Infinity,
              ease: "easeOut",
            }}
            aria-hidden="true"
            className="absolute inset-4 border border-roadix-navy/50"
          />

          {/* Locking corner brackets */}
          <motion.div
            initial={{ scale: 1.35, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.55, ease: ROADIX_EASE }}
            className="relative flex h-20 w-20 items-center justify-center border border-roadix-navy/35 bg-white/85 shadow-xs"
          >
            <span className="absolute -top-px -left-px h-3 w-3 border-t-2 border-l-2 border-roadix-red" />
            <span className="absolute -top-px -right-px h-3 w-3 border-t-2 border-r-2 border-roadix-red" />
            <span className="absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-roadix-red" />
            <span className="absolute -right-px -bottom-px h-3 w-3 border-r-2 border-b-2 border-roadix-red" />
            <MapPin className="h-7 w-7 text-roadix-red" aria-hidden="true" />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25, ease: ROADIX_EASE }}
          className="mt-2 border border-roadix-navy/25 bg-white px-3 py-1 font-mono text-[11px] font-medium tracking-[0.08em] text-roadix-navy uppercase"
        >
          PIN LOCKED · 23.7937° N, 90.4066° E
        </motion.div>
      </div>

      {/* Bottom staggered diagnostic photo upload preview cards (clear of bottom-right stage badge) */}
      <div className="relative z-10 flex flex-wrap items-center gap-2 pb-10 sm:pr-56 sm:pb-0">
        {["PHOTO 01 // BAY", "PHOTO 02 // TIRE", "PHOTO 03 // DASH"].map(
          (label, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: 0.35 + i * 0.1,
                ease: ROADIX_EASE,
              }}
              className="flex items-center gap-2 border border-roadix-navy/25 bg-white/95 px-2.5 py-1.5 font-mono text-[10px] font-medium text-roadix-navy"
            >
              <span className="h-2 w-2 bg-roadix-red" aria-hidden="true" />
              <span>{label}</span>
            </motion.div>
          ),
        )}
      </div>
    </motion.div>
  );
}

function StageTwoVisual() {
  return (
    <motion.div
      key="stage-02"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: ROADIX_EASE }}
      className="bg-blueprint-grid relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#f8fafc] p-5 sm:p-6"
    >
      {/* Animated SVG architectural vector route diagram */}
      <svg
        viewBox="0 0 640 420"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        {/* Urban road grid */}
        <path
          d="M0 130 H640 M0 280 H640 M180 0 V420 M440 0 V420"
          stroke="rgba(15, 36, 71, 0.12)"
          strokeWidth="2"
        />
        <path
          d="M90 60 L180 130 L440 280 L540 340"
          stroke="rgba(15, 36, 71, 0.14)"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />

        {/* Dynamic animated rescue vector from matched workshop (150, 110) to motorist (475, 285) */}
        <motion.path
          d="M 150 110 L 310 110 L 310 285 L 475 285"
          stroke="#DC2626"
          strokeWidth="3.5"
          strokeLinecap="square"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.05, delay: 0.18, ease: ROADIX_EASE }}
        />

        {/* Secondary workshop lines */}
        <line
          x1="475"
          y1="285"
          x2="515"
          y2="105"
          stroke="rgba(15, 36, 71, 0.25)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <line
          x1="475"
          y1="285"
          x2="165"
          y2="325"
          stroke="rgba(15, 36, 71, 0.25)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
      </svg>

      {/* Matched Workshop Card */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, delay: 0.15, ease: ROADIX_EASE }}
        className="relative z-10 mt-8 w-fit border border-roadix-navy bg-roadix-navy px-4 py-3 text-white shadow-sm"
      >
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.1em] text-red-300 uppercase">
          <Wrench className="h-3.5 w-3.5 text-roadix-red" aria-hidden="true" />
          <span>VERIFIED WORKSHOP MATCHED</span>
        </div>
        <p className="mt-1 font-display text-sm font-semibold">
          Banani Corridor Garage · Online
        </p>
        <p className="font-mono text-[11px] text-blue-100/80">
          ATOMIC ACCEPT LOCK ACQUIRED
        </p>
      </motion.div>

      {/* Motorist Target Badge */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.65, ease: ROADIX_EASE }}
        className="relative z-10 mb-7 self-end border border-roadix-red bg-white px-3.5 py-2 font-mono text-[11px] text-roadix-navy-deep shadow-xs sm:mb-8"
      >
        <span className="font-semibold text-roadix-red">MOTORIST PIN</span> · EN ROUTE VECTOR
      </motion.div>
    </motion.div>
  );
}

function StageThreeVisual() {
  return (
    <motion.div
      key="stage-03"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: ROADIX_EASE }}
      className="relative grid h-full w-full items-center gap-4 overflow-hidden bg-white p-5 sm:grid-cols-12 sm:p-6"
    >
      {/* Left Nano Banana visual column */}
      <motion.div
        initial={{ opacity: 0, x: -14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, ease: ROADIX_EASE }}
        className="relative hidden h-full min-h-[200px] overflow-hidden border border-roadix-navy/20 sm:col-span-5 sm:block"
      >
        <Image
          src="/images/services/svc-engine.jpg"
          alt="ROADIX verified mechanic inspecting engine bay for itemized quote"
          fill
          sizes="300px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-roadix-navy-deep/70 via-transparent to-transparent" />
        <p className="absolute bottom-2.5 left-2.5 font-mono text-[10px] font-medium tracking-[0.09em] text-white uppercase">
          ON-SITE DIAGNOSTIC
        </p>
      </motion.div>

      {/* Right Staggered Itemized Quote Sheet */}
      <div className="z-10 flex flex-col justify-center space-y-2.5 pb-6 sm:col-span-7 sm:pb-0">
        <div className="flex items-center justify-between border-b border-roadix-navy/20 pb-2">
          <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-roadix-navy uppercase">
            DIAGNOSTIC QUOTE · v1
          </span>
          <motion.span
            initial={{ scale: 1.12, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.55, ease: ROADIX_EASE }}
            className="inline-flex items-center gap-1 border border-roadix-red bg-roadix-red px-2 py-0.5 font-mono text-[10px] font-semibold text-white uppercase"
          >
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            APPROVED GATE
          </motion.span>
        </div>

        <div className="divide-y divide-border border border-border bg-[#f8fafc]">
          {quoteRows.map((row, idx) => (
            <motion.div
              key={row.label}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.32,
                delay: 0.12 + idx * 0.11,
                ease: ROADIX_EASE,
              }}
              className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
            >
              <div className="min-w-0">
                <span className="mr-1.5 font-mono text-[10px] font-semibold text-roadix-red">
                  [{row.type}]
                </span>
                <span className="text-roadix-navy-deep">{row.label}</span>
              </div>
              <span className="shrink-0 font-mono font-semibold text-roadix-navy-deep">
                {row.amount}
              </span>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.48, ease: ROADIX_EASE }}
          className="flex items-center justify-between bg-roadix-navy px-3.5 py-2.5 text-white"
        >
          <span className="font-mono text-[11px] tracking-[0.08em] uppercase">
            TOTAL BEFORE REPAIR
          </span>
          <span className="font-display text-lg font-semibold">৳1,450</span>
        </motion.div>
      </div>
    </motion.div>
  );
}

function StageFourVisual() {
  return (
    <motion.div
      key="stage-04"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: ROADIX_EASE }}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-roadix-navy-deep p-5 text-white sm:p-6"
    >
      {/* Bespoke Nano Banana recovery truck background */}
      <Image
        src="/images/services/svc-towing.jpg"
        alt="ROADIX flatbed recovery dispatch completed"
        fill
        sizes="(max-width: 1024px) 100vw, 55vw"
        className="object-cover object-center opacity-45"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-roadix-navy-deep via-roadix-navy-deep/75 to-roadix-navy-deep/50" />

      {/* Top closure header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: ROADIX_EASE }}
        className="relative z-10 mt-6 flex items-center justify-between border-b border-white/20 pb-3"
      >
        <span className="font-mono text-[11px] font-medium tracking-[0.1em] text-blue-100 uppercase">
          SEQUENTIAL STATUS TIMELINE
        </span>
        <span className="bg-roadix-red px-2 py-0.5 font-mono text-[10px] font-semibold text-white uppercase">
          COMPLETED ✓
        </span>
      </motion.div>

      {/* Center Animated Sequential Progress Bar */}
      <div className="relative z-10 my-auto space-y-3">
        <div className="grid grid-cols-4 gap-2">
          {closureSteps.map((step, idx) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: 0.1 + idx * 0.12,
                ease: ROADIX_EASE,
              }}
              className="border border-white/25 bg-roadix-navy/90 p-2.5"
            >
              <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-red-300">
                <span>0{idx + 1}</span>
                <Check className="h-3 w-3 text-white" aria-hidden="true" />
              </div>
              <p className="font-mono text-[10px] font-semibold tracking-[0.06em] uppercase">
                {step}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="h-1 w-full overflow-hidden bg-white/20">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.0, delay: 0.15, ease: ROADIX_EASE }}
            className="h-full w-full origin-left bg-roadix-red"
          />
        </div>
      </div>

      {/* Bottom settlement & rating card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.55, ease: ROADIX_EASE }}
        className="relative z-10 mb-7 flex flex-wrap items-center justify-between gap-2 border border-white/25 bg-white px-3.5 py-2.5 text-roadix-navy-deep sm:mb-8"
      >
        <span className="font-mono text-[11px] font-semibold uppercase">
          CASH SETTLEMENT RECORDED
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-roadix-red">
          <Star className="h-3.5 w-3.5 fill-roadix-red text-roadix-red" aria-hidden="true" />
          5.0 / 5 WORKSHOP RATED
        </span>
      </motion.div>
    </motion.div>
  );
}

export function DispatchCanvasSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [stageTicks, setStageTicks] = useState<Record<string, number>>({});
  const inViewRef = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        inViewRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = setInterval(() => {
      if (!inViewRef.current) return;
      setStageIndex((prev) => (prev + 1) % dispatchStages.length);
    }, 4200);

    return () => clearInterval(timer);
  }, [isPlaying]);

  const currentStage = dispatchStages[stageIndex] ?? dispatchStages[0];

  function bumpStageGlitch(code: string) {
    setStageTicks((prev) => ({ ...prev, [code]: (prev[code] ?? 0) + 1 }));
  }

  return (
    <section
      ref={sectionRef}
      id="dispatch"
      className="border-b border-border bg-white px-5 py-16 sm:px-10 lg:px-14 lg:py-24"
    >
      <ScrollReveal
        y={18}
        className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5"
      >
        <div>
          <p className="font-mono text-xs font-medium tracking-[0.12em] text-roadix-red uppercase">
            [ 04 {"//"} HOW IT WORKS ]
          </p>
          <h2 className="mt-2 font-display text-3xl leading-[1.12] font-semibold tracking-[-0.025em] text-roadix-navy-deep sm:text-[2.15rem]">
            Four gated stages from SOS to verified repair
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-2 border border-border bg-white px-3.5 py-2 font-mono text-xs font-medium tracking-[0.1em] text-roadix-navy uppercase transition hover:border-roadix-navy"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5 text-roadix-red" aria-hidden="true" />
              <GlitchText text="Pause Preview" />
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-roadix-red" aria-hidden="true" />
              <GlitchText text="Auto-Cycle Preview" />
            </>
          )}
        </button>
      </ScrollReveal>

      <div className="grid items-center gap-10 lg:grid-cols-12">
        {/* Left: Crimson L-Bracketed Animated 4-Stage Workflow Showcase */}
        <div className="lg:col-span-7">
          <div className="relative min-h-[340px] w-full border border-roadix-red/35 bg-[#f8fafc] sm:aspect-4/3 sm:min-h-0">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-px -left-px z-20 h-6 w-6 border-t-2 border-l-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-px -right-px z-20 h-6 w-6 border-t-2 border-r-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-px -left-px z-20 h-6 w-6 border-b-2 border-l-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-px -bottom-px z-20 h-6 w-6 border-r-2 border-b-2 border-roadix-red"
            />

            {/* Top stage progress bar */}
            {isPlaying ? (
              <motion.div
                key={`progress-${stageIndex}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 4.2, ease: "linear" }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] origin-left bg-roadix-red"
              />
            ) : null}

            <div className="pointer-events-none absolute top-3 left-4 z-20 border border-border bg-white/95 px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.08em] text-roadix-navy uppercase">
              [ WORKFLOW PREVIEW {"//"} DHAKA ]
            </div>

            <div className="pointer-events-none absolute right-4 bottom-3 z-20 flex items-center gap-2 border border-border bg-white/95 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.06em] text-roadix-navy uppercase">
              <span className="h-2 w-2 bg-roadix-red" aria-hidden="true" />
              <span>{currentStage.previewTag}</span>
            </div>

            <AnimatePresence mode="wait">
              {stageIndex === 0 ? (
                <StageOneVisual />
              ) : stageIndex === 1 ? (
                <StageTwoVisual />
              ) : stageIndex === 2 ? (
                <StageThreeVisual />
              ) : (
                <StageFourVisual />
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Rotating Reticle + Clipped Horizontal Stage Copy + Sliding Stage Tabs */}
        <div className="space-y-6 lg:col-span-5">
          <div className="flex items-center gap-3">
            <svg
              width="36"
              height="36"
              viewBox="0 0 36 36"
              fill="none"
              aria-hidden="true"
              className="animate-reticle shrink-0 text-roadix-navy"
            >
              <circle
                cx="18"
                cy="18"
                r="15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <circle cx="18" cy="18" r="4" fill="#DC2626" />
            </svg>

            <div className="min-w-0 overflow-x-hidden py-0.5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStage.code}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25, ease: ROADIX_EASE }}
                >
                  <p className="font-mono text-xs font-medium tracking-[0.08em] text-roadix-red uppercase">
                    STAGE {currentStage.code}
                  </p>
                  <h3 className="font-display text-xl leading-[1.2] font-semibold tracking-[-0.02em] text-roadix-navy-deep sm:text-[1.45rem]">
                    {currentStage.name}
                  </h3>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="min-h-[4.75rem] overflow-x-hidden">
            <AnimatePresence mode="wait">
              <motion.p
                key={`summary-${currentStage.code}`}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.25, ease: ROADIX_EASE }}
                className="text-[15px] leading-[1.68] tracking-[-0.005em] text-muted-foreground"
              >
                {currentStage.summary}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="divide-y divide-border border-t border-b border-border">
            {dispatchStages.map((stage, idx) => {
              const active = idx === stageIndex;
              return (
                <button
                  key={stage.code}
                  type="button"
                  onMouseEnter={() => bumpStageGlitch(stage.code)}
                  onFocus={() => bumpStageGlitch(stage.code)}
                  onClick={() => {
                    setStageIndex(idx);
                    setIsPlaying(false);
                  }}
                  className={`relative flex w-full cursor-pointer items-center justify-between px-3.5 py-3.5 text-left transition-colors ${
                    active
                      ? "text-white"
                      : "bg-white text-roadix-navy/75 hover:bg-[#f8fafc] hover:text-roadix-navy-deep"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="dispatch-stage-active"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 bg-roadix-navy"
                    />
                  ) : null}

                  <span className="relative z-10 flex items-center gap-3 font-mono text-xs font-medium tracking-[0.09em] uppercase">
                    <span
                      className={active ? "text-red-400" : "text-roadix-navy/45"}
                    >
                      {stage.code}
                    </span>
                    <GlitchText text={stage.name} trigger={stageTicks[stage.code]} />
                  </span>
                  <span
                    className={`relative z-10 h-2 w-2 transition-colors ${
                      active ? "bg-roadix-red" : "bg-border"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
