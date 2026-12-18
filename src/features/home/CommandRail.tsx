"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, PhoneCall, ShieldCheck, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { RoadixBrand } from "@/components/brand/RoadixBrand";
import { OdometerText } from "@/components/motion/MicroInteractions";
import { useSmoothScroll } from "@/components/motion/MotionProvider";
import { ROADIX_EASE, StatusPulse } from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { ChamferButton } from "@/components/ui/chamfer-button";
import type { UserRole } from "@/shared/constants/roadix";

interface CommandRailProps {
  user: {
    name: string;
    role: UserRole;
  } | null;
}

const navSections = [
  { id: "hero", label: "Home" },
  { id: "mission", label: "Why ROADIX" },
  { id: "services", label: "Services" },
  { id: "dispatch", label: "How It Works" },
  { id: "mechanics", label: "For Mechanics" },
] as const;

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

export function CommandRail({ user }: CommandRailProps) {
  const { scrollToTarget } = useSmoothScroll();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [clock, setClock] = useState<string>("--:--:-- --");
  const [activeId, setActiveId] = useState<string>("hero");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const railRef = useRef<HTMLElement | null>(null);

  const sosHref = user ? "/sos" : "/login?next=%2Fsos";
  // shortcut: route signed-in account button to /sos until Steps 8-10 add role dashboards.
  const accountHref = user ? "/sos" : "/login";
  const accountLabel = user ? "My Requests" : "Sign In";

  useEffect(() => {
    const tick = () => setClock(formatDhakaClock(new Date()));
    const raf = requestAnimationFrame(tick);
    const interval = setInterval(tick, 1000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const elements = navSections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: "-18% 0px -45% 0px", threshold: [0.05, 0.2, 0.45] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDrawerOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  function handleRailPointerMove(e: React.PointerEvent<HTMLElement>) {
    if (prefersReducedMotion) return;
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const yPct = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    rail.style.setProperty("--rail-glow-y", `${yPct.toFixed(1)}%`);
  }

  function handleSectionClick(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
    e.preventDefault();
    setDrawerOpen(false);
    scrollToTarget(`#${id}`, { offset: 0, duration: prefersReducedMotion ? 0 : 0.9 });
  }

  return (
    <>
      {/* Desktop Fixed Dark Blue Navigation Rail */}
      <aside
        ref={railRef}
        onPointerMove={handleRailPointerMove}
        aria-label="Primary site navigation"
        className="group/rail fixed top-0 left-0 z-40 hidden h-dvh w-[224px] flex-col justify-between overflow-x-hidden overflow-y-auto bg-roadix-navy px-4 py-5 text-white lg:flex"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50 transition-opacity duration-300 group-hover/rail:opacity-90"
          style={{
            background:
              "radial-gradient(240px circle at 0% var(--rail-glow-y, 48%), rgba(220, 38, 38, 0.22), rgba(255, 255, 255, 0.05) 45%, transparent 75%)",
          }}
        />

        {/* Restored Live Dhaka BST Clock + Horizontal Official Brand Lockup */}
        <div className="relative z-10 space-y-4">
          <div className="rounded-xl border border-white/12 bg-white/[0.06] px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-medium tracking-[0.08em] text-blue-200/85 uppercase">
                Dhaka · BST
              </span>
              <StatusPulse tone="red" size="sm" />
            </div>
            <div
              aria-label="Current Dhaka time"
              className="mt-1 font-mono text-sm font-semibold text-white tabular-nums"
            >
              <OdometerText value={clock} />
            </div>
          </div>

          <Link
            href="/"
            className="group block rounded-xl p-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-roadix-red"
          >
            <RoadixBrand
              tone="light"
              size="md"
              subtitle="24/7 Roadside Help"
              priority
            />
          </Link>

          <p className="flex items-center gap-1.5 border-t border-white/12 pt-3 font-sans text-xs leading-snug text-blue-100/85">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-roadix-red" aria-hidden="true" />
            <span>Price approved first</span>
          </p>
        </div>

        {/* Middle Section Navigation with Gliding Concentric Active Pill */}
        <nav aria-label="Page sections" className="relative z-10 my-4 space-y-1">
          {navSections.map((item) => {
            const isActive = activeId === item.id;
            const isHovered = hoveredId === item.id;
            const isLit = isActive || isHovered;

            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleSectionClick(e, item.id)}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(item.id)}
                onBlur={() => setHoveredId(null)}
                aria-current={isActive ? "location" : undefined}
                className={`group relative flex min-h-11 items-center rounded-xl px-3.5 py-2 font-sans text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isLit ? "text-white" : "text-blue-100/85 hover:text-white"
                }`}
              >
                {isActive ? (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : "command-rail-active-pill"}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 360, damping: 32 }
                    }
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-xl border border-white/15 bg-gradient-to-r from-roadix-red/25 via-white/12 to-white/5 shadow-soft-xs"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 rounded-xl bg-white/8 transition-opacity duration-200 ${
                      isHovered ? "opacity-100" : "opacity-0"
                    }`}
                  />
                )}

                <span className="relative z-10 flex items-center gap-2.5">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full transition-all duration-200 ${
                      isActive
                        ? "scale-110 bg-roadix-red shadow-[0_0_8px_rgba(220,38,38,0.85)]"
                        : isHovered
                          ? "bg-roadix-red/85"
                          : "bg-blue-200/45"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
              </a>
            );
          })}
        </nav>

        {/* Bottom Primary CTAs (SOS always static and instant) */}
        <div className="relative z-10 space-y-2.5 border-t border-white/15 pt-4">
          <ChamferButton
            label={accountLabel}
            href={accountHref}
            variant="outline-light"
            fullWidth
          />
          <ChamferButton
            label="Get Help Now"
            href={sosHref}
            variant="emergency"
            icon={<PhoneCall className="h-4 w-4" />}
            fullWidth
          />
        </div>
      </aside>

      {/* Mobile / Tablet Sticky Dark Blue Top Bar */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-2 border-b border-white/15 bg-roadix-navy px-4 text-white lg:hidden">
        <Link
          href="/"
          className="group flex min-h-11 items-center rounded-xl pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <RoadixBrand tone="light" size="compact" priority />
        </Link>

        <div className="flex items-center gap-2">
          <ChamferButton label="Get Help" href={sosHref} variant="emergency" />
          <button
            type="button"
            aria-label={drawerOpen ? "Close menu" : "Open menu"}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/25 bg-white/8 text-white transition hover:border-white/50 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Down Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen ? (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{
              duration: prefersReducedMotion ? 0.05 : 0.22,
              ease: ROADIX_EASE,
            }}
            className="fixed inset-x-0 top-16 bottom-0 z-30 flex flex-col justify-between overflow-y-auto bg-roadix-navy-deep px-5 py-6 text-white lg:hidden"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 text-sm font-medium text-blue-100">
                <span className="inline-flex items-center gap-2">
                  <StatusPulse tone="red" size="sm" />
                  <span>Dhaka · BST</span>
                </span>
                <span className="font-mono text-xs font-semibold text-white tabular-nums">
                  {clock}
                </span>
              </div>

              <nav aria-label="Mobile sections" className="space-y-1.5 pt-1">
                {navSections.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => handleSectionClick(e, item.id)}
                      aria-current={isActive ? "location" : undefined}
                      className={`flex min-h-11 items-center justify-between rounded-xl px-4 py-3 font-sans text-base font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                        isActive
                          ? "border border-white/15 bg-white/12 text-white"
                          : "text-blue-100 hover:bg-white/8 hover:text-white"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          isActive ? "bg-roadix-red" : "bg-white/25"
                        }`}
                        aria-hidden="true"
                      />
                    </a>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-3 border-t border-white/15 pt-5">
              <ChamferButton
                label={accountLabel}
                href={accountHref}
                variant="outline-light"
                size="lg"
                fullWidth
              />
              <ChamferButton
                label="Get Help Now"
                href={sosHref}
                variant="emergency"
                size="lg"
                icon={<PhoneCall className="h-4 w-4" />}
                fullWidth
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
