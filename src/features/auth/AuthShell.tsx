"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, BadgeCheck, ShieldCheck, Wrench } from "lucide-react";
import { RoadixBrand } from "@/components/brand/RoadixBrand";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  ROADIX_EASE,
  ScrollReveal,
  StatusPulse,
} from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";

const trustBenefits = [
  {
    id: "verified-account",
    icon: ShieldCheck,
    title: "Verified account for safety",
    detail: "Your phone and vehicle details help the mechanic reach you faster.",
  },
  {
    id: "checked-workshops",
    icon: Wrench,
    title: "Checked workshops only",
    detail:
      "Every mechanic is reviewed by our team before taking roadside jobs.",
  },
  {
    id: "price-approval",
    icon: BadgeCheck,
    title: "No repair without your OK",
    detail:
      "You see the full BDT price list and approve it before work starts.",
  },
] as const;

export function AuthShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reducedMotion = usePrefersReducedMotion();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const railRef = useRef<HTMLElement | null>(null);

  const isAuthTabRoute = pathname === "/login" || pathname === "/register";

  function handleRailPointerMove(e: React.PointerEvent<HTMLElement>) {
    const rail = railRef.current;
    if (!rail || reducedMotion) return;
    const rect = rail.getBoundingClientRect();
    const yPct = Math.min(
      100,
      Math.max(0, ((e.clientY - rect.top) / rect.height) * 100),
    );
    rail.style.setProperty("--rail-glow-y", `${yPct.toFixed(1)}%`);
  }

  return (
    <div className="flex min-h-screen flex-col bg-roadix-navy">
      <div className="flex-1 lg:p-4">
      {/* Mobile / Tablet Dark Blue Top Bar */}
      <header className="sticky top-0 z-40 flex min-h-16 items-center justify-between border-b border-white/15 bg-roadix-navy px-4 py-2 text-white lg:hidden">
        <Link
          href="/"
          className="group flex min-h-11 items-center rounded-xl pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <RoadixBrand tone="light" size="compact" priority />
        </Link>

        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 font-sans text-sm font-semibold text-blue-100 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ArrowLeft className="h-4 w-4 text-roadix-red" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </header>

      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-[1440px] lg:min-h-[calc(100vh-2rem)] lg:grid-cols-12">
        {/* Left Sticky Dark Blue Structural Panel (always visible while scrolling tall forms) */}
        <aside
          ref={railRef}
          onPointerMove={handleRailPointerMove}
          aria-label="Why ROADIX requires an account"
          className="group/rail relative hidden flex-col justify-between overflow-hidden border border-white/15 bg-roadix-navy px-8 py-7 text-white lg:sticky lg:top-4 lg:col-span-5 lg:flex lg:h-[calc(100vh-2rem)] lg:rounded-l-3xl"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-300 group-hover/rail:opacity-100"
            style={{
              background:
                "radial-gradient(280px circle at 0% var(--rail-glow-y, 45%), rgba(220, 38, 38, 0.24), rgba(255, 255, 255, 0.06) 45%, transparent 75%)",
            }}
          />

          <div className="relative z-10 space-y-6">
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5">
                <StatusPulse tone="red" size="sm" />
                <p className="font-sans text-xs font-semibold text-blue-100">
                  24/7 Roadside Help · Bangladesh
                </p>
              </div>

              <Link
                href="/"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 font-sans text-sm font-semibold text-blue-100 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ArrowLeft
                  className="h-4 w-4 text-roadix-red"
                  aria-hidden="true"
                />
                <span>Back to Home</span>
              </Link>
            </div>

            <Link
              href="/"
              className="group inline-flex min-h-11 items-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <RoadixBrand
                tone="light"
                size="lg"
                subtitle="Help when the road doesn't."
                priority
              />
            </Link>

            <div className="space-y-2.5 pt-1">
              <p className="font-sans text-xs font-semibold tracking-wide text-red-300 uppercase">
                Safe, transparent roadside help
              </p>
              <h1 className="font-display text-3xl leading-[1.15] font-bold tracking-[-0.025em] text-white xl:text-[2.25rem]">
                Help on the road, with clear pricing upfront.
              </h1>
            </div>
          </div>

          {/* 3 Always-Visible Trust Highlight Cards (never hidden at opacity 0) */}
          <div className="relative z-10 space-y-2.5 border-t border-white/15 pt-5">
            {trustBenefits.map((item) => {
              const Icon = item.icon;
              const lit = hoveredId === item.id;
              return (
                <div
                  key={item.id}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={`relative overflow-hidden rounded-2xl border p-3.5 transition-all duration-200 ${
                    lit
                      ? "border-white/30 bg-white/12 shadow-soft-sm"
                      : "border-white/15 bg-white/[0.06]"
                  }`}
                >
                  <div className="relative z-10 flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border transition-colors duration-200 ${
                        lit
                          ? "border-red-300/45 bg-roadix-red/25 text-red-200"
                          : "border-white/15 bg-white/10 text-red-300"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-sans text-sm font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-blue-100/90 sm:text-sm">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right Crisp Opaque Porcelain Canvas (never muddy grey over dark navy) */}
        <main className="flex flex-col justify-center bg-[radial-gradient(ellipse_at_top_right,#ffffff_0%,#f8fafc_60%,#edf2f9_100%)] px-4 py-8 text-roadix-navy-deep sm:px-10 sm:py-10 lg:col-span-7 lg:rounded-r-3xl lg:border-y lg:border-r lg:border-white/15 lg:px-14">
          <ScrollReveal
            immediate
            delay={0.03}
            duration={0.32}
            y={8}
            className="relative mx-auto w-full max-w-[480px] rounded-[20px] border border-border/90 bg-white p-6 shadow-soft-md sm:p-8"
          >
            {isAuthTabRoute ? (
              <nav
                aria-label="Sign in or create account"
                className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-border/80 bg-slate-100/90 p-1"
              >
                <Link
                  href="/login"
                  aria-current={pathname === "/login" ? "page" : undefined}
                  className={`relative flex min-h-11 items-center justify-center rounded-[7px] px-2 py-2 text-center font-sans text-[13px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-navy sm:px-3 sm:text-sm ${
                    pathname === "/login"
                      ? "text-white"
                      : "text-roadix-navy hover:bg-white/80"
                  }`}
                >
                  {pathname === "/login" ? (
                    <motion.span
                      layoutId={reducedMotion ? undefined : "auth-tab-active"}
                      transition={
                        reducedMotion
                          ? { duration: 0.01 }
                          : {
                              type: "spring",
                              stiffness: 380,
                              damping: 32,
                            }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[7px] bg-roadix-navy shadow-soft-xs"
                    />
                  ) : null}
                  <span className="relative z-10">Sign In</span>
                </Link>
                <Link
                  href="/register"
                  aria-current={pathname === "/register" ? "page" : undefined}
                  className={`relative flex min-h-11 items-center justify-center rounded-[7px] px-2 py-2 text-center font-sans text-[13px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-navy sm:px-3 sm:text-sm ${
                    pathname === "/register"
                      ? "text-white"
                      : "text-roadix-navy hover:bg-white/80"
                  }`}
                >
                  {pathname === "/register" ? (
                    <motion.span
                      layoutId={reducedMotion ? undefined : "auth-tab-active"}
                      transition={
                        reducedMotion
                          ? { duration: 0.01 }
                          : { duration: 0.25, ease: ROADIX_EASE }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[7px] bg-roadix-navy shadow-soft-xs"
                    />
                  ) : null}
                  <span className="relative z-10">Create Account</span>
                </Link>
              </nav>
            ) : null}

            {children}
          </ScrollReveal>
        </main>
      </div>
      </div>
      <SiteFooter variant="auth" />
    </div>
  );
}
