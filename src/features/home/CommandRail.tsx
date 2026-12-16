"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useSmoothScroll } from "@/components/motion/MotionProvider";
import { ROADIX_EASE } from "@/components/motion/Reveal";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { GlitchText } from "@/components/ui/glitch-text";
import type { UserRole } from "@/shared/constants/roadix";

interface CommandRailProps {
  user: {
    name: string;
    role: UserRole;
  } | null;
}

const navSections = [
  { id: "hero", label: "Overview", code: "01" },
  { id: "mission", label: "What We Do", code: "02" },
  { id: "services", label: "Services", code: "03" },
  { id: "dispatch", label: "How It Works", code: "04" },
  { id: "mechanics", label: "Mechanics", code: "05" },
];

function getRolePath(role: UserRole): string {
  if (role === "admin") return "/admin";
  if (role === "mechanic") return "/mechanic";
  return "/motorist";
}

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
  const [clock, setClock] = useState<string>("--:--:-- --");
  const [activeId, setActiveId] = useState<string>("hero");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [wordmarkTick, setWordmarkTick] = useState(0);
  const [navTicks, setNavTicks] = useState<Record<string, number>>({});
  const railRef = useRef<HTMLElement | null>(null);

  const sosHref = user ? "/sos" : "/login?next=%2Fsos";
  const accountHref = user ? getRolePath(user.role) : "/login";
  const accountLabel = user ? "DASHBOARD" : "SIGN IN";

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

  function handleRailPointerMove(e: React.PointerEvent<HTMLElement>) {
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const yPct = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    rail.style.setProperty("--rail-glow-y", `${yPct.toFixed(1)}%`);
  }

  function triggerNavGlitch(id: string) {
    setNavTicks((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }

  function handleSectionClick(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
    e.preventDefault();
    setDrawerOpen(false);
    scrollToTarget(`#${id}`, { offset: 0, duration: 1.05 });
  }

  return (
    <>
      {/* Desktop Fixed Dark Blue Command Rail with Left-Edge Ambient Glow & Sliding Active Bar */}
      <aside
        ref={railRef}
        onPointerMove={handleRailPointerMove}
        aria-label="Primary command navigation"
        className="group/rail fixed top-0 left-0 z-40 hidden h-dvh w-[224px] flex-col justify-between overflow-x-hidden overflow-y-auto border-r border-white/15 bg-roadix-navy px-5 py-5 text-white lg:flex"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-55 transition-opacity duration-300 group-hover/rail:opacity-100"
          style={{
            background:
              "radial-gradient(240px circle at 0% var(--rail-glow-y, 48%), rgba(220, 38, 38, 0.24), rgba(255, 255, 255, 0.06) 45%, transparent 75%)",
          }}
        />

        {/* Top Dhaka Clock + Unmodified Transparent Official Logo */}
        <div className="relative z-10 space-y-5">
          <div className="border-b border-white/15 pb-3">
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
            onMouseEnter={() => setWordmarkTick((n) => n + 1)}
            onFocus={() => setWordmarkTick((n) => n + 1)}
            className="group block space-y-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-roadix-red"
          >
            <Image
              src="/images/roadix-mark.png"
              alt="ROADIX official logo"
              width={512}
              height={512}
              priority
              className="h-12 w-12 object-contain transition-all duration-300 group-hover:scale-[1.03] group-hover:drop-shadow-[0_0_14px_rgba(220,38,38,0.55)]"
            />
            <div>
              <p className="font-display text-2xl leading-none font-semibold tracking-[-0.025em] text-white transition-all group-hover:[text-shadow:0_0_12px_rgba(255,255,255,0.4)]">
                <GlitchText text="ROADIX" trigger={wordmarkTick} />
              </p>
              <p className="mt-1 font-mono text-[11px] font-medium tracking-[0.14em] text-blue-200/75 uppercase">
                Roadside Dispatch
              </p>
            </div>
          </Link>
        </div>

        {/* Middle Vertical Index with Framer Motion Gliding Active Indicator & Glitch Hover */}
        <nav aria-label="Section index" className="relative z-10 space-y-0.5">
          {navSections.map((item) => {
            const isActive = activeId === item.id;
            const isHovered = hoveredId === item.id;
            const isLit = isActive || isHovered;

            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleSectionClick(e, item.id)}
                onMouseEnter={() => {
                  setHoveredId(item.id);
                  triggerNavGlitch(item.id);
                }}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => {
                  setHoveredId(item.id);
                  triggerNavGlitch(item.id);
                }}
                onBlur={() => setHoveredId(null)}
                className={`group relative -mx-5 flex items-center justify-between px-5 py-2 font-mono text-xs font-medium tracking-[0.11em] uppercase transition-colors duration-200 ${
                  isLit
                    ? "text-white [text-shadow:0_0_10px_rgba(255,255,255,0.45)]"
                    : "text-blue-200/55 hover:text-white"
                }`}
              >
                {isActive ? (
                  <motion.span
                    layoutId="command-rail-active-bar"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-y-1.5 left-0 w-[3px] bg-roadix-red shadow-[0_0_12px_rgba(220,38,38,0.95)]"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-1.5 left-0 w-[3px] bg-roadix-red/80 transition-opacity duration-200 ${
                      isHovered ? "opacity-100" : "opacity-0"
                    }`}
                  />
                )}

                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-roadix-red/22 via-white/8 to-transparent transition-opacity duration-200 ${
                    isLit ? "opacity-100" : "opacity-0"
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute right-5 bottom-0 left-5 h-px bg-white/15 transition-opacity duration-200 ${
                    isLit ? "opacity-100" : "opacity-0"
                  }`}
                />

                <span className="relative z-10 flex items-center gap-2.5">
                  <span
                    className={`h-1.5 w-1.5 transition-all duration-200 ${
                      isLit
                        ? "bg-roadix-red shadow-[0_0_8px_rgba(220,38,38,0.9)]"
                        : "bg-white/25"
                    }`}
                    aria-hidden="true"
                  />
                  <GlitchText text={item.label} trigger={navTicks[item.id]} />
                </span>
                <span
                  className={`relative z-10 text-[11px] transition-opacity ${
                    isLit ? "text-red-300 opacity-100" : "opacity-55"
                  }`}
                >
                  {item.code}
                </span>
              </a>
            );
          })}
        </nav>

        {/* Bottom Chamfered CTA Stack */}
        <div className="relative z-10 space-y-2.5 border-t border-white/15 pt-4">
          <ChamferButton
            label={accountLabel}
            href={accountHref}
            variant="outline-light"
            fullWidth
          />
          <ChamferButton
            label="EMERGENCY SOS"
            href={sosHref}
            variant="emergency"
            fullWidth
          />
        </div>
      </aside>

      {/* Mobile / Tablet Compact Dark Blue Top Bar */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/15 bg-roadix-navy px-4 text-white lg:hidden">
        <Link href="/" className="group flex items-center gap-2.5">
          <Image
            src="/images/roadix-mark.png"
            alt="ROADIX official logo"
            width={512}
            height={512}
            priority
            className="h-8 w-8 object-contain transition group-hover:drop-shadow-[0_0_10px_rgba(220,38,38,0.5)]"
          />
          <span className="font-display text-lg font-semibold tracking-[-0.02em] text-white">
            <GlitchText text="ROADIX" />
          </span>
        </Link>

        <div className="flex items-center gap-2.5">
          <ChamferButton label="SOS" href={sosHref} variant="emergency" />
          <button
            type="button"
            aria-label={drawerOpen ? "Close menu" : "Open menu"}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-white/25 text-white transition hover:border-roadix-red hover:bg-white/10"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Animated Mobile Slide-Down Drawer */}
      <AnimatePresence>
        {drawerOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: ROADIX_EASE }}
            className="fixed inset-x-0 top-16 bottom-0 z-30 flex flex-col justify-between bg-roadix-navy-deep px-6 py-8 text-white lg:hidden"
          >
            <nav aria-label="Mobile sections" className="space-y-4">
              {navSections.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => handleSectionClick(e, item.id)}
                  className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-sm font-medium tracking-[0.12em] text-blue-100 uppercase hover:text-white"
                >
                  <GlitchText text={item.label} />
                  <span className="text-xs text-roadix-red">{item.code}</span>
                </a>
              ))}
            </nav>

            <div className="space-y-3 border-t border-white/15 pt-5">
              <ChamferButton
                label={accountLabel}
                href={accountHref}
                variant="outline-light"
                fullWidth
              />
              <ChamferButton
                label="EMERGENCY SOS"
                href={sosHref}
                variant="emergency"
                fullWidth
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
