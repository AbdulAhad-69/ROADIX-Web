"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ROADIX_EASE, ScrollReveal } from "@/components/motion/Reveal";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { GlitchText } from "@/components/ui/glitch-text";
import {
  SERVICE_CATEGORIES,
  VEHICLE_TYPES,
  type ServiceCategoryId,
} from "@/shared/constants/roadix";

const fieldProtocols: Record<ServiceCategoryId, readonly string[]> = {
  battery_electrical: [
    "12V load check & safe booster jump-start",
    "Alternator & starter circuit voltage diagnostic",
    "Terminal cleaning or roadside battery replacement quote",
  ],
  puncture: [
    "On-spot puncture assessment & wheel safety check",
    "Spare wheel mounting or tubeless plug repair",
    "Valve stem replacement & pressure balancing",
  ],
  overheating_engine: [
    "Coolant pressure & radiator hose leak inspection",
    "Thermostat, fan relay & belt fault isolation",
    "Escalation to flatbed towing if block repair is unsafe",
  ],
  fuel: [
    "Sealed emergency petrol or diesel delivery",
    "Fuel priming & vapor-lock recovery start check",
    "Escort verification to nearest refuel station",
  ],
  towing: [
    "Direct flatbed or wheel-lift recovery dispatch",
    "Vehicle-class matched winch & tie-down protocol",
    "Destination workshop handoff with itemized distance quote",
  ],
  other: [
    "Brake caliper, clutch, belt, or lock triage",
    "Diagnostic photo review via signed Cloudinary upload",
    "Clear repair vs. recovery recommendation before quoting",
  ],
};

const disciplinePlates: Record<ServiceCategoryId, { src: string; alt: string }> = {
  battery_electrical: {
    src: "/images/services/svc-battery.jpg",
    alt: "ROADIX 12V battery and booster clamp diagnostic kit",
  },
  puncture: {
    src: "/images/services/svc-puncture.jpg",
    alt: "ROADIX roadside pneumatic torque wrench and tire pressure gauge",
  },
  overheating_engine: {
    src: "/images/services/svc-engine.jpg",
    alt: "ROADIX engine bay thermal probe and coolant leak inspection",
  },
  fuel: {
    src: "/images/services/svc-fuel.jpg",
    alt: "ROADIX sealed emergency roadside fuel canister",
  },
  towing: {
    src: "/images/services/svc-towing.jpg",
    alt: "ROADIX dark-navy flatbed recovery tow truck loading sedan",
  },
  other: {
    src: "/images/services/svc-other.jpg",
    alt: "ROADIX mechanical caliper, serpentine belt, and socket triage kit",
  },
};

interface ServicesAccordionSectionProps {
  isAuthenticated: boolean;
}

export function ServicesAccordionSection({
  isAuthenticated,
}: ServicesAccordionSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [rowTicks, setRowTicks] = useState<Record<string, number>>({});

  const activeService = SERVICE_CATEGORIES[activeIndex] ?? SERVICE_CATEGORIES[0];
  const activePlate = disciplinePlates[activeService.id];
  const activeTarget = `/sos?category=${activeService.id}`;
  const activeHref = isAuthenticated
    ? activeTarget
    : `/login?next=${encodeURIComponent(activeTarget)}`;

  function bumpRowGlitch(id: string) {
    setRowTicks((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }

  return (
    <section
      id="services"
      className="border-b border-border bg-[#f8fafc] px-5 py-16 sm:px-10 lg:px-14 lg:py-24"
    >
      <ScrollReveal
        y={18}
        className="mb-8 flex flex-col justify-between gap-5 border-b border-border pb-5 lg:flex-row lg:items-end"
      >
        <div>
          <p className="font-mono text-xs font-medium tracking-[0.12em] text-roadix-red uppercase">
            [ 03 {"//"} BREAKDOWN DISCIPLINES ]
          </p>
          <h2 className="mt-2 font-display text-3xl leading-[1.12] font-semibold tracking-[-0.025em] text-roadix-navy-deep sm:text-[2.15rem]">
            Dispatch coverage across six fault classes
          </h2>
        </div>

        {/* Numbered Selector Bar with Gliding Active Highlight */}
        <div
          role="tablist"
          aria-label="Service category index"
          className="flex flex-wrap items-center gap-1.5"
        >
          {SERVICE_CATEGORIES.map((category, idx) => {
            const active = idx === activeIndex;
            const code = `0${idx + 1}`;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIndex(idx)}
                className={`relative cursor-pointer border px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                  active
                    ? "border-roadix-navy text-white"
                    : "border-border bg-white text-roadix-navy/70 hover:border-roadix-navy hover:text-roadix-navy"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="svc-tab-active"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-0 bg-roadix-navy"
                  />
                ) : null}
                <span className="relative z-10">
                  <GlitchText text={code} />
                </span>
              </button>
            );
          })}
        </div>
      </ScrollReveal>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left: Smooth Spring-Expanding Hairline Accordion Rows */}
        <div className="divide-y divide-border border-t border-b border-border bg-white lg:col-span-7">
          {SERVICE_CATEGORIES.map((category, idx) => {
            const active = idx === activeIndex;
            const code = `0${idx + 1}`;
            const target = `/sos?category=${category.id}`;
            const href = isAuthenticated
              ? target
              : `/login?next=${encodeURIComponent(target)}`;

            return (
              <div
                key={category.id}
                className={`relative transition-colors ${
                  active ? "bg-white" : "bg-[#f8fafc]/60 hover:bg-white"
                }`}
              >
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[3px] bg-roadix-red"
                  />
                ) : null}

                <button
                  type="button"
                  aria-expanded={active}
                  onMouseEnter={() => bumpRowGlitch(category.id)}
                  onFocus={() => bumpRowGlitch(category.id)}
                  onClick={() => setActiveIndex(idx)}
                  className="group flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:py-[18px]"
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={`font-mono text-xs font-medium transition-colors ${
                        active ? "text-roadix-red" : "text-roadix-navy/45"
                      }`}
                    >
                      {code}
                    </span>
                    <span
                      className={`font-display text-lg font-semibold tracking-[-0.015em] transition-colors sm:text-xl ${
                        active
                          ? "text-roadix-navy-deep"
                          : "text-roadix-navy/65 group-hover:text-roadix-navy-deep"
                      }`}
                    >
                      <GlitchText
                        text={category.label}
                        trigger={rowTicks[category.id]}
                      />
                    </span>
                  </div>

                  <span
                    className={`h-2.5 w-2.5 shrink-0 transition-all duration-200 ${
                      active
                        ? "scale-110 bg-roadix-red shadow-[0_0_8px_rgba(220,38,38,0.5)]"
                        : "border border-roadix-navy/30"
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {active ? (
                    <motion.div
                      key={`${category.id}-body`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: ROADIX_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-border/70 px-5 pt-4 pb-5 sm:pl-12">
                        <p className="text-[15px] leading-[1.65] tracking-[-0.005em] text-muted-foreground">
                          {category.description}
                        </p>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                          <span className="font-mono text-[11px] font-medium tracking-[0.06em] text-roadix-navy/70 uppercase">
                            {VEHICLE_TYPES.map((v) => v.label).join(" · ")}
                          </span>
                          <ChamferButton
                            label={`REQUEST ${category.label.split(" ")[0]}`}
                            href={href}
                            variant="outline-dark"
                          />
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Right: Dark Blue L-Bracketed Tactical Panel + Bespoke Nano Banana Discipline Plate */}
        <div className="lg:col-span-5 lg:sticky lg:top-6">
          <div className="relative bg-roadix-navy p-5 text-white sm:p-6">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-10 h-5 w-5 border-t-2 border-l-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 z-10 h-5 w-5 border-t-2 border-r-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 z-10 h-5 w-5 border-b-2 border-l-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 z-10 h-5 w-5 border-r-2 border-b-2 border-roadix-red"
            />

            <div className="mb-3.5 flex items-center justify-between border-b border-white/15 pb-3">
              <span className="font-mono text-xs font-medium tracking-[0.08em] text-red-400">
                SVC-0{activeIndex + 1} {"//"} PROTOCOL
              </span>
              <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-blue-200/80 uppercase">
                BDT QUOTE LOCK
              </span>
            </div>

            {/* Bespoke 60-30-10 Nano Banana Visual Plate Frame */}
            <div className="relative mb-4 aspect-16/10 w-full overflow-hidden border border-white/20 bg-roadix-navy-deep">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeService.id}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: ROADIX_EASE }}
                  className="relative h-full w-full"
                >
                  <Image
                    src={activePlate.src}
                    alt={activePlate.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-roadix-navy-deep/75 to-transparent" />
                </motion.div>
              </AnimatePresence>
              <span className="pointer-events-none absolute bottom-2 left-2.5 z-10 font-mono text-[10px] font-medium tracking-[0.12em] text-white/90 uppercase">
                DISCIPLINE 0{activeIndex + 1}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeService.id}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.24, ease: ROADIX_EASE }}
              >
                <h3 className="font-display text-xl leading-[1.2] font-semibold tracking-[-0.02em] text-white sm:text-[1.35rem]">
                  {activeService.label}
                </h3>
                <p className="mt-1.5 text-sm leading-[1.55] text-blue-100/80">
                  {activeService.description}
                </p>

                <ul className="mt-3.5 space-y-2 border-t border-white/15 pt-3.5">
                  {fieldProtocols[activeService.id].map((step) => (
                    <li
                      key={step}
                      className="flex items-start gap-2.5 text-xs leading-snug text-blue-50 sm:text-sm"
                    >
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-roadix-red"
                        aria-hidden="true"
                      />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            <div className="mt-5 border-t border-white/15 pt-4">
              <ChamferButton
                label="INITIATE SOS FOR THIS ISSUE"
                href={activeHref}
                variant="emergency"
                fullWidth
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
