"use client";

import Image from "next/image";
import {
  BatteryCharging,
  Disc,
  Flame,
  Fuel,
  Truck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import {
  InteractiveSurface,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { Badge } from "@/components/ui/badge";
import { ChamferButton } from "@/components/ui/chamfer-button";
import {
  SERVICE_CATEGORIES,
  type ServiceCategoryId,
} from "@/shared/constants/roadix";

interface ServiceUiMeta {
  title: string;
  description: string;
  icon: LucideIcon;
  imageSrc: string;
  imageAlt: string;
  badge?: string;
}

const serviceUiMeta: Record<ServiceCategoryId, ServiceUiMeta> = {
  battery_electrical: {
    title: "Dead Battery & Electrical",
    description:
      "Jump-start, dead battery check, and starter or alternator help on the spot.",
    icon: BatteryCharging,
    imageSrc: "/images/services/svc-battery.jpg",
    imageAlt: "ROADIX mechanic jump-start and battery testing kit",
    badge: "Most Requested",
  },
  puncture: {
    title: "Flat Tire / Puncture",
    description:
      "Quick spare wheel change, puncture plug repair, and tire pressure check.",
    icon: Disc,
    imageSrc: "/images/services/svc-puncture.jpg",
    imageAlt: "ROADIX roadside tire wrench and pressure gauge",
    badge: "Fast Curbside Fix",
  },
  overheating_engine: {
    title: "Engine & Overheating",
    description:
      "Coolant leak check, overheating help, or checking why your vehicle won't start.",
    icon: Flame,
    imageSrc: "/images/services/svc-engine.jpg",
    imageAlt: "ROADIX mechanic checking an engine bay and cooling system",
  },
  fuel: {
    title: "Out of Fuel",
    description:
      "Safe emergency petrol or diesel delivery so you can reach the nearest pump.",
    icon: Fuel,
    imageSrc: "/images/services/svc-fuel.jpg",
    imageAlt: "ROADIX sealed emergency roadside fuel container",
  },
  towing: {
    title: "Towing & Recovery",
    description:
      "Safe flatbed or recovery truck pickup when a roadside repair isn't enough.",
    icon: Truck,
    imageSrc: "/images/services/svc-towing.jpg",
    imageAlt: "ROADIX recovery tow truck loading a car",
  },
  other: {
    title: "Other Mechanical Trouble",
    description:
      "Help with brakes, belts, clutch, locks, or any unexpected breakdown.",
    icon: Wrench,
    imageSrc: "/images/services/svc-other.jpg",
    imageAlt: "ROADIX mechanic tool kit for brakes, belts, and general repairs",
  },
};

interface ServicesQuickPickSectionProps {
  isAuthenticated: boolean;
}

export function ServicesQuickPickSection({
  isAuthenticated,
}: ServicesQuickPickSectionProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const featuredCategories = SERVICE_CATEGORIES.slice(0, 2);
  const gridCategories = SERVICE_CATEGORIES.slice(2);

  function resolveServiceHref(categoryId: ServiceCategoryId) {
    const target = `/sos?category=${categoryId}`;
    return isAuthenticated
      ? target
      : `/login?next=${encodeURIComponent(target)}`;
  }

  return (
    <section
      id="services"
      className="border-b border-border/80 bg-[#f8fafc] px-5 py-16 sm:px-10 lg:px-14 lg:py-24"
    >
      <ScrollReveal
        y={18}
        className="mb-10 flex flex-col justify-between gap-4 border-b border-border/80 pb-6 lg:flex-row lg:items-end"
      >
        <div className="max-w-2xl space-y-2">
          <Badge variant="softRed" dot>
            Roadside Services
          </Badge>
          <h2 className="font-display text-3xl leading-[1.15] font-bold tracking-[-0.025em] text-roadix-navy-deep sm:text-[2.25rem]">
            What happened to your vehicle?
          </h2>
          <p className="text-base leading-[1.6] text-slate-700">
            Pick the problem closest to yours below to start a help request. You
            review and approve the exact BDT price before repairs start.
          </p>
        </div>

        <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-roadix-navy/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-roadix-navy shadow-soft-xs sm:text-sm">
          Available for cars, bikes &amp; light vans
        </span>
      </ScrollReveal>

      {/* Tier 1: Top 2 Urgent Emergencies as Wider Split Featured Cards */}
      <StaggerGroup
        staggerDelay={0.07}
        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
      >
        {featuredCategories.map((category, index) => {
          const meta = serviceUiMeta[category.id];
          const Icon = meta.icon;
          const href = resolveServiceHref(category.id);

          return (
            <StaggerItem key={category.id} className="h-full">
              <InteractiveSurface className="h-full">
                <article className="group grid h-full overflow-hidden rounded-[20px] border border-border/90 bg-white shadow-soft-sm transition-all duration-200 hover:border-roadix-navy/35 hover:shadow-soft-md sm:grid-cols-12">
                  {/* Visual Plate */}
                  <div className="relative min-h-[210px] overflow-hidden bg-roadix-navy-deep sm:col-span-5 sm:min-h-full">
                    <Image
                      src={meta.imageSrc}
                      alt={meta.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 42vw, 24vw"
                      className={`object-cover transition-transform duration-500 ${
                        prefersReducedMotion ? "" : "group-hover:scale-105"
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-roadix-navy-deep/55 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-roadix-navy-deep/15"
                    />
                    <span
                      aria-hidden="true"
                      className="surface-frosted absolute top-3.5 left-3.5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/40 text-roadix-red shadow-soft-md"
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="flex flex-col justify-between p-6 sm:col-span-7">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge
                          variant={index === 0 ? "softRed" : "softNavy"}
                          dot
                        >
                          {meta.badge ?? "Urgent Dispatch"}
                        </Badge>
                        <span className="text-xs font-medium text-slate-600">
                          Cars · Bikes · Vans
                        </span>
                      </div>

                      <h3 className="mt-3.5 font-display text-2xl leading-snug font-semibold tracking-[-0.02em] text-roadix-navy-deep">
                        {meta.title}
                      </h3>
                      <p className="mt-2 text-sm leading-[1.6] text-slate-700">
                        {meta.description}
                      </p>
                    </div>

                    <div className="mt-6">
                      <ChamferButton
                        label="Request this help"
                        href={href}
                        variant={index === 0 ? "emergency" : "navy"}
                        fullWidth
                      />
                    </div>
                  </div>
                </article>
              </InteractiveSurface>
            </StaggerItem>
          );
        })}
      </StaggerGroup>

      {/* Tier 2: Balanced 4-Card Grid for Remaining Breakdown Disciplines */}
      <StaggerGroup
        staggerDelay={0.05}
        className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {gridCategories.map((category) => {
          const meta = serviceUiMeta[category.id];
          const Icon = meta.icon;
          const href = resolveServiceHref(category.id);

          return (
            <StaggerItem key={category.id} className="h-full">
              <InteractiveSurface className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/90 bg-white shadow-soft-xs transition-all duration-200 hover:border-roadix-navy/35 hover:shadow-soft-md">
                  {/* Preserved Nano Banana Plate */}
                  <div className="relative aspect-16/10 w-full overflow-hidden bg-roadix-navy-deep">
                    <Image
                      src={meta.imageSrc}
                      alt={meta.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                      className={`object-cover transition-transform duration-500 ${
                        prefersReducedMotion ? "" : "group-hover:scale-105"
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-roadix-navy-deep/55 to-transparent"
                    />
                  </div>

                  {/* Card Body with Floating Icon Medallion */}
                  <div className="relative flex flex-1 flex-col justify-between px-5 pt-7 pb-5">
                    <span
                      aria-hidden="true"
                      className="absolute -top-5 left-5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white text-roadix-red shadow-soft-sm"
                    >
                      <Icon className="h-5 w-5" />
                    </span>

                    <div>
                      <h3 className="font-display text-lg leading-snug font-semibold tracking-[-0.015em] text-roadix-navy-deep">
                        {meta.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-[1.55] text-slate-700">
                        {meta.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-1">
                      <ChamferButton
                        label="Request this help"
                        href={href}
                        variant="outline-dark"
                        fullWidth
                      />
                    </div>
                  </div>
                </article>
              </InteractiveSurface>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
    </section>
  );
}
