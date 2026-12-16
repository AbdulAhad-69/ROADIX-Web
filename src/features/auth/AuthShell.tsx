"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { ROADIX_EASE, ScrollReveal, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import { GlitchText } from "@/components/ui/glitch-text";

const protocolInvariants = [
  {
    code: "01",
    title: "AUTHENTICATED SOS ONLY",
    detail: "Every roadside dispatch ties to a verified motorist session.",
  },
  {
    code: "02",
    title: "ADMIN-VETTED MECHANICS",
    detail: "Partner accounts stay in motorist mode until operations approves.",
  },
  {
    code: "03",
    title: "ITEMIZED BDT QUOTE LOCK",
    detail: "Repairs remain blocked until you explicitly approve the active quote.",
  },
];

function formatDhakaClock(date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Dhaka",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(date);
  } catch {
    return date.toLocaleTimeString();
  }
}

export function AuthShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [clock, setClock] = useState<string>("--:--:-- --");
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const railRef = useRef<HTMLElement | null>(null);

  const isAuthTabRoute = pathname === "/login" || pathname === "/register";

  useEffect(() => {
    const tick = () => setClock(formatDhakaClock(new Date()));
    const raf = requestAnimationFrame(tick);
    const interval = setInterval(tick, 1000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(interval);
    };
  }, []);

  function handleRailPointerMove(e: React.PointerEvent<HTMLElement>) {
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const yPct = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    rail.style.setProperty("--rail-glow-y", `${yPct.toFixed(1)}%`);
  }

  return (
    <div className="min-h-screen bg-roadix-navy lg:p-3">
      {/* Mobile / Tablet Dark Blue Top Bar */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/15 bg-roadix-navy px-4 text-white lg:hidden">
        <Link href="/" className="group flex items-center gap-2.5">
          <Image
            src="/images/roadix-mark.png"
            alt="ROADIX official logo"
            width={512}
            height={512}
            priority
            className="h-8 w-8 object-contain"
          />
          <span className="font-display text-lg font-semibold tracking-[-0.02em] text-white">
            <GlitchText text="ROADIX" />
          </span>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-[0.1em] text-blue-100 uppercase hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-roadix-red" aria-hidden="true" />
          <GlitchText text="HOME" />
        </Link>
      </header>

      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-[1440px] lg:min-h-[calc(100vh-1.5rem)] lg:grid-cols-12">
        {/* Left Dark Blue Structural Panel with Pointer Glow */}
        <aside
          ref={railRef}
          onPointerMove={handleRailPointerMove}
          aria-label="ROADIX authentication overview"
          className="group/rail relative hidden flex-col justify-between overflow-hidden border-r border-white/15 bg-roadix-navy px-8 py-8 text-white lg:col-span-5 lg:flex"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-300 group-hover/rail:opacity-100"
            style={{
              background:
                "radial-gradient(280px circle at 0% var(--rail-glow-y, 45%), rgba(220, 38, 38, 0.24), rgba(255, 255, 255, 0.06) 45%, transparent 75%)",
            }}
          />

          <div className="relative z-10 space-y-8">
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <div>
                <p className="font-mono text-[11px] font-medium tracking-[0.1em] text-blue-200/75 uppercase">
                  [ DHAKA · BST ]
                </p>
                <div className="mt-1 flex items-center gap-2 font-mono text-xs font-medium text-white tabular-nums">
                  <span
                    className="h-1.5 w-1.5 bg-roadix-red shadow-[0_0_8px_rgba(220,38,38,0.85)]"
                    aria-hidden="true"
                  />
                  <span>{clock}</span>
                </div>
              </div>

              <Link
                href="/"
                className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.1em] text-blue-100 uppercase transition hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-roadix-red" aria-hidden="true" />
                <GlitchText text="BACK TO HOME" />
              </Link>
            </div>

            <Link href="/" className="group inline-flex items-center gap-3.5">
              <Image
                src="/images/roadix-mark.png"
                alt="ROADIX official logo"
                width={512}
                height={512}
                priority
                className="h-14 w-14 object-contain transition-all duration-300 group-hover:drop-shadow-[0_0_14px_rgba(220,38,38,0.55)]"
              />
              <div>
                <p className="font-display text-2xl leading-none font-semibold tracking-[-0.025em] text-white">
                  <GlitchText text="ROADIX" />
                </p>
                <p className="mt-1.5 font-mono text-[11px] font-medium tracking-[0.14em] text-blue-200/75 uppercase">
                  Access Gate {"//"} v1
                </p>
              </div>
            </Link>

            <div className="space-y-3 pt-2">
              <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-red-400 uppercase">
                [ ACCOUNTABLE ROADSIDE ACCESS ]
              </p>
              <h1 className="font-display text-3xl leading-[1.12] font-medium tracking-[-0.025em] text-white xl:text-[2.35rem]">
                Authenticated dispatch built for roadside certainty.
              </h1>
            </div>
          </div>

          {/* 3 Hairline Protocol Invariants with Left Highlight & Stagger Entrance */}
          <StaggerGroup
            immediate
            delayChildren={0.12}
            staggerDelay={0.07}
            className="relative z-10 space-y-1 border-t border-white/15 pt-6"
          >
            {protocolInvariants.map((item) => {
              const lit = hoveredCode === item.code;
              return (
                <StaggerItem
                  key={item.code}
                  className="relative -mx-8 px-8 py-3 transition-colors"
                >
                  <div
                    onMouseEnter={() => setHoveredCode(item.code)}
                    onMouseLeave={() => setHoveredCode(null)}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-2 left-0 w-[3px] bg-roadix-red transition-opacity duration-200 ${
                        lit
                          ? "opacity-100 shadow-[0_0_12px_rgba(220,38,38,0.9)]"
                          : "opacity-0"
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-roadix-red/20 via-white/6 to-transparent transition-opacity duration-200 ${
                        lit ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    <div className="relative z-10 flex items-baseline gap-3">
                      <span className="font-mono text-xs font-medium text-red-400">
                        {item.code}
                      </span>
                      <div>
                        <p className="font-mono text-xs font-medium tracking-[0.1em] text-white uppercase">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-blue-100/75">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </aside>

        {/* Right Pure White Chamfered Form Canvas */}
        <main className="chamfer-md flex flex-col justify-center bg-white px-5 py-10 text-roadix-navy-deep sm:px-10 lg:col-span-7 lg:px-14">
          <ScrollReveal
            immediate
            delay={0.05}
            y={14}
            duration={0.4}
            className="relative mx-auto w-full max-w-[440px] border border-border/80 bg-white p-6 sm:p-8"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-px -left-px h-5 w-5 border-t-2 border-l-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-px -right-px h-5 w-5 border-t-2 border-r-2 border-roadix-navy"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-px -left-px h-5 w-5 border-b-2 border-l-2 border-roadix-navy"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-px -bottom-px h-5 w-5 border-r-2 border-b-2 border-roadix-red"
            />

            {isAuthTabRoute ? (
              <div className="mb-7 grid grid-cols-2 border border-border bg-[#f8fafc]">
                <Link
                  href="/login"
                  className={`relative py-2.5 text-center font-mono text-xs font-medium tracking-[0.11em] uppercase transition-colors ${
                    pathname === "/login"
                      ? "text-white"
                      : "text-roadix-navy/70 hover:text-roadix-navy"
                  }`}
                >
                  {pathname === "/login" ? (
                    <motion.span
                      layoutId="auth-tab-active"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 bg-roadix-navy"
                    />
                  ) : null}
                  <span className="relative z-10">
                    <GlitchText text="01 SIGN IN" />
                  </span>
                </Link>
                <Link
                  href="/register"
                  className={`relative border-l border-border py-2.5 text-center font-mono text-xs font-medium tracking-[0.11em] uppercase transition-colors ${
                    pathname === "/register"
                      ? "text-white"
                      : "text-roadix-navy/70 hover:text-roadix-navy"
                  }`}
                >
                  {pathname === "/register" ? (
                    <motion.span
                      layoutId="auth-tab-active"
                      transition={{ duration: 0.25, ease: ROADIX_EASE }}
                      aria-hidden="true"
                      className="absolute inset-0 bg-roadix-navy"
                    />
                  ) : null}
                  <span className="relative z-10">
                    <GlitchText text="02 REGISTER" />
                  </span>
                </Link>
              </div>
            ) : null}

            {children}
          </ScrollReveal>
        </main>
      </div>
    </div>
  );
}
