"use client";

import { useState } from "react";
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

interface ServicesAccordionSectionProps {
  isAuthenticated: boolean;
}

export function ServicesAccordionSection({
  isAuthenticated,
}: ServicesAccordionSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [rowTicks, setRowTicks] = useState<Record<string, number>>({});
  const activeService = SERVICE_CATEGORIES[activeIndex] ?? SERVICE_CATEGORIES[0];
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
      className="border-b border-border bg-[#f8fafc] px-5 py-20 sm:px-10 lg:px-14 lg:py-24"
    >
      <div className="mb-10 flex flex-col justify-between gap-6 border-b border-border pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono text-xs font-medium tracking-[0.12em] text-roadix-red uppercase">
            [ 03 {"//"} BREAKDOWN DISCIPLINES ]
          </p>
          <h2 className="mt-2 font-display text-3xl leading-[1.12] font-semibold tracking-[-0.025em] text-roadix-navy-deep sm:text-[2.15rem]">
            Dispatch coverage across six fault classes
          </h2>
        </div>

        {/* Sticky Numbered Selector Bar */}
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
                className={`cursor-pointer border px-3 py-1.5 font-mono text-xs font-medium transition ${
                  active
                    ? "border-roadix-navy bg-roadix-navy text-white"
                    : "border-border bg-white text-roadix-navy/70 hover:border-roadix-navy hover:text-roadix-navy"
                }`}
              >
                <GlitchText text={code} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Hairline Accordion Rows */}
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
                className={`transition-colors ${
                  active ? "bg-white" : "bg-[#f8fafc]/60 hover:bg-white"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={active}
                  onMouseEnter={() => bumpRowGlitch(category.id)}
                  onFocus={() => bumpRowGlitch(category.id)}
                  onClick={() => setActiveIndex(idx)}
                  className="group flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-5 text-left"
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={`font-mono text-xs font-medium ${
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
                    className={`h-2.5 w-2.5 shrink-0 transition ${
                      active ? "bg-roadix-red" : "border border-roadix-navy/30"
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {active ? (
                  <div className="border-t border-border/70 px-5 pt-4 pb-6 sm:pl-12">
                    <p className="text-[15px] leading-[1.68] tracking-[-0.005em] text-muted-foreground">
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
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Right: Sticky Dark Blue Tactical Spec Panel with Red L-Brackets */}
        <div className="lg:col-span-5">
          <div className="relative bg-roadix-navy p-7 text-white lg:sticky lg:top-8">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 h-5 w-5 border-r-2 border-b-2 border-roadix-red"
            />

            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <span className="font-mono text-xs font-medium tracking-[0.08em] text-red-400">
                SVC-0{activeIndex + 1} {"//"} PROTOCOL
              </span>
              <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-blue-200/80 uppercase">
                BDT QUOTE LOCK
              </span>
            </div>

            <h3 className="mt-5 font-display text-xl leading-[1.2] font-semibold tracking-[-0.02em] text-white sm:text-[1.45rem]">
              {activeService.label}
            </h3>
            <p className="mt-2 text-[15px] leading-[1.65] text-blue-100/80">
              {activeService.description}
            </p>

            <ul className="mt-6 space-y-3 border-t border-white/15 pt-5">
              {fieldProtocols[activeService.id].map((step) => (
                <li
                  key={step}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-blue-50"
                >
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 bg-roadix-red"
                    aria-hidden="true"
                  />
                  <span>{step}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 border-t border-white/15 pt-5">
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
