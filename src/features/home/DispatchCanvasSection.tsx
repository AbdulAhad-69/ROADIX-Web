"use client";

import { useEffect, useRef, useState } from "react";
import {
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Navigation,
  Pause,
  Play,
  Search,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  MagneticWrap,
  OdometerText,
  SquashToggleWrap,
} from "@/components/motion/MicroInteractions";
import { ROADIX_EASE, ScrollReveal, StatusPulse } from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { Badge } from "@/components/ui/badge";
import {
  EXPLAINER_STAGES,
  type ExplainerStageId,
} from "@/features/home/explainer/explainer-data";
import { ExplainerScenes } from "@/features/home/explainer/ExplainerScenes";

const AUTO_ADVANCE_MS = 5200;

const STAGE_ICONS: Record<ExplainerStageId, typeof Car> = {
  breakdown: Car,
  "select-location": MapPin,
  "find-mechanic": Search,
  "mechanic-travels": Navigation,
  "assistance-received": CheckCircle2,
};

export function DispatchCanvasSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const inViewRef = useRef(false);

  const prefersReducedMotion = usePrefersReducedMotion();
  const [stageIndex, setStageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const effectivePlaying = isPlaying && !prefersReducedMotion;
  const currentStage = EXPLAINER_STAGES[stageIndex] ?? EXPLAINER_STAGES[0];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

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
    if (!effectivePlaying) return;

    const timer = setInterval(() => {
      if (!inViewRef.current) return;
      setStageIndex((prev) => (prev + 1) % EXPLAINER_STAGES.length);
    }, AUTO_ADVANCE_MS);

    return () => clearInterval(timer);
  }, [effectivePlaying]);

  function selectStage(index: number) {
    const bounded =
      ((index % EXPLAINER_STAGES.length) + EXPLAINER_STAGES.length) %
      EXPLAINER_STAGES.length;
    setStageIndex(bounded);
    setIsPlaying(false);
  }

  function handleTabKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % EXPLAINER_STAGES.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex =
        (index - 1 + EXPLAINER_STAGES.length) % EXPLAINER_STAGES.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = EXPLAINER_STAGES.length - 1;
    }

    if (nextIndex === null) return;

    event.preventDefault();
    selectStage(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <section
      ref={sectionRef}
      id="dispatch"
      className="overflow-x-clip bg-white px-4 pt-16 pb-12 sm:px-10 sm:pt-20 sm:pb-16 lg:px-14 lg:pt-24 lg:pb-20"
    >
      <ScrollReveal
        y={14}
        className="mb-8 flex flex-col gap-4 border-b border-border/80 pb-6 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="min-w-0 max-w-2xl">
          <p className="font-sans text-sm font-semibold text-roadix-red">
            How It Works
          </p>
          <h2 className="mt-1.5 font-display text-2xl leading-[1.15] font-bold tracking-[-0.025em] text-roadix-navy-deep sm:text-3xl lg:text-[2.25rem]">
            Five clear steps from breakdown to back on the road
          </h2>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <MagneticWrap disabled={prefersReducedMotion}>
            <SquashToggleWrap disabled={prefersReducedMotion}>
              <button
                type="button"
                disabled={prefersReducedMotion}
                onClick={() => setIsPlaying((prev) => !prev)}
                className="inline-flex min-h-11 min-w-11 cursor-pointer items-center gap-2 rounded-xl border border-roadix-navy/20 bg-white px-4 py-2 font-sans text-sm font-semibold text-roadix-navy shadow-soft-xs transition hover:border-roadix-navy/40 hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-navy disabled:cursor-not-allowed disabled:opacity-60"
              >
                {effectivePlaying ? (
                  <>
                    <Pause className="h-4 w-4 text-roadix-red" aria-hidden="true" />
                    <span>Pause Walkthrough</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 text-roadix-red" aria-hidden="true" />
                    <span>
                      {prefersReducedMotion ? "Auto-Play Paused" : "Play Walkthrough"}
                    </span>
                  </>
                )}
              </button>
            </SquashToggleWrap>
          </MagneticWrap>
        </div>
      </ScrollReveal>

      <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-10">
        {/* Left: Framed 5-Stage Animated Product Explainer */}
        <div className="min-w-0 lg:col-span-7">
          <div className="flex flex-col overflow-hidden rounded-[20px] border border-roadix-navy/15 bg-white shadow-soft-md">
            {/* Top 5-segment progress timeline */}
            <div
              aria-hidden="true"
              className="grid grid-cols-5 gap-1.5 bg-[#F8FAFC] px-3.5 pt-3.5 sm:px-5"
            >
              {EXPLAINER_STAGES.map((stage, idx) => {
                const isCompleted = idx < stageIndex;
                const isActive = idx === stageIndex;
                return (
                  <div
                    key={stage.id}
                    className="h-1.5 overflow-hidden rounded-full bg-slate-200"
                  >
                    {isCompleted ? (
                      <div className="h-full w-full rounded-full bg-roadix-navy" />
                    ) : isActive && effectivePlaying ? (
                      <motion.div
                        key={`segment-${stage.id}-${stageIndex}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: AUTO_ADVANCE_MS / 1000,
                          ease: "linear",
                        }}
                        className="h-full w-full origin-left rounded-full bg-roadix-red"
                      />
                    ) : isActive ? (
                      <div className="h-full w-full rounded-full bg-roadix-red" />
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* Dedicated Flex Header Chrome Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-[#F8FAFC] px-3.5 py-2.5 sm:px-5 sm:py-3">
              <span className="inline-flex max-w-full items-center rounded-full border border-roadix-navy/15 bg-white px-2.5 py-1 font-sans text-[11px] font-semibold text-roadix-navy shadow-soft-xs sm:px-3 sm:text-xs">
                Sample walkthrough — not live tracking
              </span>

              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-roadix-navy/15 bg-white px-2.5 py-1 font-sans text-[11px] font-semibold text-roadix-navy shadow-soft-xs sm:px-3 sm:text-xs">
                <StatusPulse tone="red" size="sm" />
                <span className="truncate">{currentStage.previewTag}</span>
              </div>
            </div>

            {/* Main Layered Animated Scene Viewport */}
            <ExplainerScenes
              stageId={currentStage.id}
              prefersReducedMotion={prefersReducedMotion}
            />

            {/* Dedicated Flex Footer Chrome Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/80 bg-white px-3.5 py-3 sm:px-5">
              <p className="min-w-0 flex-1 font-sans text-xs font-medium text-slate-600 sm:text-sm">
                {currentStage.highlightText}
              </p>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous step"
                  onClick={() => selectStage(stageIndex - 1)}
                  className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl border border-roadix-navy/20 bg-white text-roadix-navy transition hover:border-roadix-navy hover:bg-[#F8FAFC] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-navy"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="inline-flex min-w-[3.25rem] items-center justify-center font-mono text-xs font-semibold text-roadix-navy-deep">
                  <OdometerText value={String(stageIndex + 1)} />
                  <span className="px-0.5 text-slate-400">/</span>
                  <span>{EXPLAINER_STAGES.length}</span>
                </span>
                <button
                  type="button"
                  aria-label="Next step"
                  onClick={() => selectStage(stageIndex + 1)}
                  className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl border border-roadix-navy/20 bg-white text-roadix-navy transition hover:border-roadix-navy hover:bg-[#F8FAFC] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-navy"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Accessible Stage Details Panel + Non-Truncating 5-Step Tablist */}
        <div className="min-w-0 space-y-5 lg:col-span-5">
          <div
            role="tabpanel"
            id={`explainer-panel-${currentStage.id}`}
            aria-labelledby={`explainer-tab-${currentStage.id}`}
            aria-live={effectivePlaying ? "off" : "polite"}
            className="rounded-2xl border border-border/80 bg-[#F8FAFC] p-4 shadow-soft-xs sm:p-5"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStage.id}
                initial={
                  prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{
                  duration: prefersReducedMotion ? 0.1 : 0.2,
                  ease: ROADIX_EASE,
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-sans text-xs font-semibold tracking-wide text-roadix-red uppercase">
                    Step {currentStage.stepNumber} of {EXPLAINER_STAGES.length}
                  </span>
                  <Badge variant="softNavy" dot className="max-w-full truncate">
                    {currentStage.locationLabel}
                  </Badge>
                </div>

                <h3 className="mt-2 font-display text-lg leading-snug font-bold tracking-[-0.02em] text-roadix-navy-deep sm:text-[1.35rem]">
                  {currentStage.title}
                </h3>

                <p className="mt-2 text-sm leading-[1.65] text-slate-700 sm:text-base">
                  {currentStage.summary}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div
            role="tablist"
            aria-label="How ROADIX works steps"
            className="space-y-2.5"
          >
            {EXPLAINER_STAGES.map((stage, idx) => {
              const active = idx === stageIndex;
              const Icon = STAGE_ICONS[stage.id];

              return (
                <button
                  key={stage.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`explainer-tab-${stage.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`explainer-panel-${stage.id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => selectStage(idx)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`relative flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 overflow-hidden rounded-2xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red sm:px-4 ${
                    active
                      ? "border-roadix-navy text-white shadow-soft-sm"
                      : "border-[#CBD5E1]/90 bg-[#F8FAFC] text-roadix-navy hover:border-roadix-navy/40 hover:bg-white hover:text-roadix-navy-deep"
                  }`}
                >
                  {active ? (
                    prefersReducedMotion ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-roadix-navy"
                      />
                    ) : (
                      <motion.span
                        layoutId="dispatch-stage-active"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        aria-hidden="true"
                        className="absolute inset-0 bg-roadix-navy"
                      />
                    )
                  ) : null}

                  <span className="relative z-10 flex min-w-0 flex-1 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-xs font-semibold ${
                        active
                          ? "bg-white/15 text-white"
                          : "bg-roadix-navy-soft text-roadix-navy"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block font-sans text-[11px] font-semibold ${
                          active ? "text-red-200" : "text-roadix-red"
                        }`}
                      >
                        Step {stage.stepNumber}
                      </span>
                      <span className="block font-sans text-sm leading-snug font-semibold">
                        {stage.shortTitle}
                      </span>
                    </span>
                  </span>

                  <span
                    className={`relative z-10 h-2.5 w-2.5 shrink-0 rounded-full transition-colors ${
                      active ? "bg-roadix-red" : "bg-slate-200"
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
