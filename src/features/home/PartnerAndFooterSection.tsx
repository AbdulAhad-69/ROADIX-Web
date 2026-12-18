"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { RoadixBrand } from "@/components/brand/RoadixBrand";
import { MagneticWrap } from "@/components/motion/MicroInteractions";
import { useSmoothScroll } from "@/components/motion/MotionProvider";
import { ScrollReveal, StatusPulse } from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { Badge } from "@/components/ui/badge";
import { ChamferButton } from "@/components/ui/chamfer-button";
import type { ServiceCategoryId } from "@/shared/constants/roadix";

interface PartnerAndFooterSectionProps {
  isAuthenticated: boolean;
}

const sectionLinks = [
  { href: "#hero", label: "Home" },
  { href: "#mission", label: "Why ROADIX" },
  { href: "#services", label: "Services" },
  { href: "#dispatch", label: "How It Works" },
  { href: "#mechanics", label: "For Mechanics" },
] as const;

const serviceFooterLinks: ReadonlyArray<{
  id: ServiceCategoryId;
  label: string;
}> = [
  { id: "battery_electrical", label: "Dead Battery" },
  { id: "puncture", label: "Flat Tire" },
  { id: "overheating_engine", label: "Engine & Overheating" },
  { id: "fuel", label: "Out of Fuel" },
  { id: "towing", label: "Towing & Recovery" },
];

const partnerPerks = [
  {
    icon: MapPin,
    title: "Nearby breakdown alerts",
    detail: "Receive roadside requests near your garage or recovery truck.",
  },
  {
    icon: ShieldCheck,
    title: "Verified partner badge",
    detail: "Build motorist trust with reviewed workshop credentials.",
  },
  {
    icon: CheckCircle2,
    title: "Clear upfront BDT quotes",
    detail: "Send itemized quotes and start repairs once approved.",
  },
] as const;

export function PartnerAndFooterSection({
  isAuthenticated,
}: PartnerAndFooterSectionProps) {
  const { scrollToTarget } = useSmoothScroll();
  const prefersReducedMotion = usePrefersReducedMotion();
  const footerVisualRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: footerVisualRef,
    offset: ["start end", "end end"],
  });
  const corridorY = useTransform(scrollYProgress, [0, 1], ["-3%", "0%"]);

  const sosHref = isAuthenticated ? "/sos" : "/login?next=%2Fsos";
  // shortcut: route signed-in users to /sos until Step 9 implements /mechanic.
  const mechanicHref = isAuthenticated ? "/sos" : "/register?role=mechanic";
  const mechanicCtaLabel = isAuthenticated
    ? "Go to Help Center"
    : "Apply as a Mechanic";

  function resolveServiceHref(categoryId: ServiceCategoryId) {
    const target = `/sos?category=${categoryId}`;
    return isAuthenticated
      ? target
      : `/login?next=${encodeURIComponent(target)}`;
  }

  const accountLinks = isAuthenticated
    ? [
        { href: "/sos", label: "My Requests", red: false },
        { href: sosHref, label: "Get Roadside Help", red: true },
      ]
    : [
        { href: "/login", label: "Sign In", red: false },
        { href: "/register", label: "Create Account", red: false },
        { href: "/register?role=mechanic", label: "Apply as a Mechanic", red: false },
        { href: sosHref, label: "Get Roadside Help", red: true },
      ];

  return (
    <div id="mechanics" className="relative overflow-x-clip bg-white">
      {/* Single Continuous Edge-Free Light Porcelain Surface (from #dispatch white -> soft mist -> pure white) */}
      <div className="relative bg-gradient-to-b from-white via-[#F6F9FD] via-42% to-white">
        {/* Light Porcelain Mechanic Partner Section (no clipped orbs or hard boundaries) */}
        <section className="relative px-5 pt-16 pb-16 sm:px-10 sm:pt-20 sm:pb-20 lg:px-14 lg:pt-24 lg:pb-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-8 h-72 w-72 -translate-y-1/2 rounded-full bg-roadix-navy-soft/35 blur-3xl"
          />

          <ScrollReveal y={14} className="relative z-10">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
              <div className="space-y-6 lg:col-span-6">
                <Badge variant="softNavy" dot>
                  For Workshops &amp; Recovery Drivers
                </Badge>

                <h2 className="font-display text-3xl leading-[1.12] font-bold tracking-[-0.028em] text-roadix-navy-deep sm:text-4xl lg:text-[2.5rem]">
                  Are you a workshop or recovery driver? Join our verified network
                </h2>

                <p className="max-w-xl text-base leading-[1.7] text-slate-600 sm:text-[1.0625rem]">
                  Register your garage or recovery truck, get verified by our team,
                  and receive nearby breakdown requests with clear upfront BDT
                  quotes.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <MagneticWrap>
                    <ChamferButton
                      label={mechanicCtaLabel}
                      href={mechanicHref}
                      variant="navy"
                      size="lg"
                      icon={<Wrench className="h-4 w-4" />}
                    />
                  </MagneticWrap>
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-status-success-ink sm:text-sm">
                    <StatusPulse tone="success" size="sm" />
                    Open for verified workshops across Bangladesh
                  </span>
                </div>
              </div>

              {/* Open Hairline Ledger on Light Canvas (zero dark walls, zero nested boxes) */}
              <div className="lg:col-span-6 lg:border-l lg:border-roadix-navy/10 lg:pl-12">
                <div className="mb-6 flex items-center gap-3.5">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-roadix-navy text-white shadow-soft-sm">
                    <Wrench className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-bold text-roadix-navy-deep">
                      ROADIX Partner Network
                    </p>
                    <p className="text-xs text-slate-600 sm:text-sm">
                      Built for independent mechanics, garages &amp; tow operators
                    </p>
                  </div>
                </div>

                <ul className="divide-y divide-roadix-navy/10">
                  {partnerPerks.map((perk) => {
                    const Icon = perk.icon;
                    return (
                      <li
                        key={perk.title}
                        className="flex items-start gap-4 py-5 first:pt-3 last:pb-2"
                      >
                        <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8EFF9] text-roadix-navy">
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="font-sans text-base font-semibold text-roadix-navy-deep">
                            {perk.title}
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-slate-600">
                            {perk.detail}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* Seamless Light Footer Sitting on Same Continuous Surface */}
        <footer className="relative">
          <ScrollReveal
            y={14}
            className="relative z-10 grid gap-10 px-5 pt-12 pb-10 sm:px-10 sm:pt-14 sm:pb-12 lg:px-14 lg:pt-16 lg:pb-14 xl:grid-cols-12 xl:gap-12"
          >
            {/* Left Identity & Immediate Emergency Action */}
            <div className="space-y-5 xl:col-span-5">
              <RoadixBrand
                tone="dark"
                size="lg"
                subtitle="Help when the road doesn't."
              />

              <p className="max-w-md text-sm leading-[1.7] text-slate-700 sm:text-base">
                Verified roadside rescue across Dhaka and major highways — with
                itemized BDT quotes approved before repairs start.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <ChamferButton
                  label="Request Roadside Help"
                  href={sosHref}
                  variant="emergency"
                  size="lg"
                  icon={<PhoneCall className="h-4 w-4" />}
                />
              </div>

              <p className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                <StatusPulse tone="red" size="sm" />
                <span>Dhaka &amp; Major Highways · 24/7 Dispatch</span>
              </p>
            </div>

            {/* Right 3-Column Navigation */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 xl:col-span-7 xl:pl-8">
              <div className="space-y-3">
                <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
                  Explore
                </p>
                <ul className="space-y-0.5 font-sans text-sm font-medium text-roadix-navy">
                  {sectionLinks.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToTarget(item.href, {
                            duration: prefersReducedMotion ? 0 : 0.9,
                          });
                        }}
                        className="inline-flex min-h-11 items-center rounded-lg px-1 -mx-1 transition-colors hover:text-roadix-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-navy"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
                  Roadside Help
                </p>
                <ul className="space-y-0.5 font-sans text-sm font-medium text-roadix-navy">
                  {serviceFooterLinks.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={resolveServiceHref(item.id)}
                        className="inline-flex min-h-11 items-center rounded-lg px-1 -mx-1 transition-colors hover:text-roadix-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-navy"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-2 space-y-3 sm:col-span-1">
                <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
                  Account &amp; Help
                </p>
                <ul className="space-y-0.5 font-sans text-sm font-medium text-roadix-navy">
                  {accountLinks.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className={`inline-flex min-h-11 items-center rounded-lg px-1 -mx-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-navy ${
                          item.red
                            ? "font-semibold text-roadix-red hover:text-roadix-red-dark hover:underline"
                            : "hover:text-roadix-red"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </ScrollReveal>

          {/* Seamless White -> Halftone -> Deep Navy Expressway Dissolve */}
          <div
            ref={footerVisualRef}
            className="relative overflow-hidden bg-gradient-to-b from-white via-white via-25% to-[#081324]"
          >
            <div className="relative aspect-[16/8] min-h-[280px] w-full sm:min-h-[360px] lg:aspect-[16/7.5] lg:min-h-[430px]">
              <div
                className="relative h-full w-full"
                style={{
                  maskImage:
                    "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.06) 6%, rgba(0,0,0,0.42) 16%, rgba(0,0,0,0.85) 26%, black 34%, black 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.06) 6%, rgba(0,0,0,0.42) 16%, rgba(0,0,0,0.85) 26%, black 34%, black 100%)",
                }}
              >
                <motion.div
                  style={prefersReducedMotion ? { y: "0%" } : { y: corridorY }}
                  className="relative -top-[3%] h-[106%] w-full will-change-transform"
                >
                  <Image
                    src="/images/footer-corridor.jpg"
                    alt="ROADIX night expressway horizon"
                    fill
                    sizes="(max-width: 1024px) 100vw, 85vw"
                    className="object-cover object-bottom"
                  />
                </motion.div>
              </div>

              {/* Gentle top scrim merges pure white footer cleanly into the masked halftone sky */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white via-white/55 to-transparent sm:h-32"
              />
              {/* Smooth bottom horizon fade anchors the copyright metadata without a hard divider line */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#081324] via-[#081324]/75 to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 px-5 py-5 font-sans text-xs font-medium text-blue-100/90 sm:px-10 lg:px-14">
                <span>© 2026 ROADIX. All rights reserved.</span>
                <span>Dhaka, Bangladesh · 24/7 Verified Roadside Assistance</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
