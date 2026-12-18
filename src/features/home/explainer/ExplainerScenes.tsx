"use client";

import {
  BatteryCharging,
  Car,
  Check,
  CheckCircle2,
  Disc,
  MapPin,
  Navigation,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Wrench,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  AnimatedCheckmark,
  OdometerText,
} from "@/components/motion/MicroInteractions";
import { ROADIX_EASE } from "@/components/motion/Reveal";
import {
  EXPLAINER_NEARBY_WORKSHOPS,
  EXPLAINER_PROBLEM_CHIPS,
  EXPLAINER_QUOTE_ITEMS,
  type ExplainerStageId,
} from "@/features/home/explainer/explainer-data";

interface SceneProps {
  prefersReducedMotion: boolean;
}

const CENTER_ORIGIN_STYLE = {
  transformBox: "fill-box" as const,
  transformOrigin: "center",
};

function SedanSvg({
  x = 0,
  y = 0,
  hoodOpen = false,
  hazardsActive = false,
  headlightBeam = false,
  wheelsSpinning = false,
  prefersReducedMotion = false,
}: {
  x?: number;
  y?: number;
  hoodOpen?: boolean;
  hazardsActive?: boolean;
  headlightBeam?: boolean;
  wheelsSpinning?: boolean;
  prefersReducedMotion?: boolean;
}) {
  const wheelSpinTransition =
    wheelsSpinning && !prefersReducedMotion
      ? { duration: 0.9, repeat: Infinity, ease: "linear" as const }
      : undefined;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Headlight cone when car is repaired / running */}
      {headlightBeam ? (
        <polygon
          points="190,31 285,12 285,55 190,38"
          fill="url(#sedanHeadlightGrad)"
          opacity="0.7"
        />
      ) : null}

      {/* Ground shadow */}
      <ellipse cx="98" cy="70" rx="88" ry="9" fill="rgba(11, 25, 44, 0.28)" />

      {/* Amber hazard asphalt reflection */}
      {hazardsActive ? (
        <motion.ellipse
          cx="102"
          cy="70"
          rx="96"
          ry="12"
          fill="rgba(245, 158, 11, 0.22)"
          style={CENTER_ORIGIN_STYLE}
          initial={prefersReducedMotion ? { opacity: 0.3 } : { opacity: 0.1 }}
          animate={
            prefersReducedMotion ? { opacity: 0.3 } : { opacity: [0.1, 0.45, 0.1] }
          }
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 0.95, repeat: Infinity, ease: "easeInOut" }
          }
        />
      ) : null}

      {/* Main sedan chassis */}
      <path
        d="M 18 46 L 26 28 Q 34 22 48 20 L 72 6 Q 82 2 106 2 L 134 2 Q 150 2 160 18 L 178 22 Q 190 25 191 36 L 191 52 Q 191 58 183 58 L 166 58 A 17 17 0 0 0 134 58 L 70 58 A 17 17 0 0 0 38 58 L 22 58 Q 14 58 14 50 Z"
        fill="#0F2447"
        stroke="#0B192C"
        strokeWidth="1.8"
      />

      {/* Side sculpt accent */}
      <path
        d="M 28 36 L 182 34"
        stroke="#27477F"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Glass cabin */}
      <path
        d="M 55 21 L 75 8 Q 82 5 102 5 L 102 22 Z"
        fill="#DBEAFE"
        opacity="0.92"
      />
      <path
        d="M 108 5 L 132 5 Q 144 5 153 20 L 108 22 Z"
        fill="#BFDBFE"
        opacity="0.92"
      />

      {/* Popped hood & gentle steam wisps when broken down */}
      {hoodOpen ? (
        <g>
          <path
            d="M 156 20 L 189 9"
            stroke="#163361"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M 160 22 L 188 12"
            stroke="#94A3B8"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {[0, 1, 2].map((idx) => (
            <motion.path
              key={idx}
              d={`M ${168 + idx * 7} 10 Q ${164 + idx * 7} 2 ${170 + idx * 7} -6`}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2"
              strokeLinecap="round"
              initial={prefersReducedMotion ? { opacity: 0.55, y: 0 } : { opacity: 0, y: 4 }}
              animate={
                prefersReducedMotion
                  ? { opacity: 0.55, y: 0 }
                  : { opacity: [0, 0.75, 0], y: [4, -10] }
              }
              transition={
                prefersReducedMotion
                  ? undefined
                  : { duration: 1.8, delay: idx * 0.45, repeat: Infinity, ease: "easeOut" }
              }
            />
          ))}
        </g>
      ) : null}

      {/* Headlight & Taillight */}
      <rect x="183" y="30" width="8" height="7" rx="3" fill="#FEF08A" />
      <rect x="14" y="32" width="7" height="8" rx="2.5" fill="#DC2626" />

      {/* Pulsing hazard lights with explicit fill-box origin */}
      {hazardsActive ? (
        <g>
          {[
            { cx: 18, cy: 35 },
            { cx: 187, cy: 33 },
          ].map((pos, i) => (
            <g key={i}>
              <motion.circle
                cx={pos.cx}
                cy={pos.cy}
                r="10"
                fill="#F59E0B"
                style={CENTER_ORIGIN_STYLE}
                initial={
                  prefersReducedMotion ? { opacity: 0.45 } : { opacity: 0.15, scale: 0.85 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 0.45 }
                    : { opacity: [0.15, 0.85, 0.15], scale: [0.85, 1.35, 0.85] }
                }
                transition={
                  prefersReducedMotion
                    ? undefined
                    : { duration: 0.95, repeat: Infinity, ease: "easeInOut" }
                }
              />
              <circle cx={pos.cx} cy={pos.cy} r="3.5" fill="#FBBF24" />
            </g>
          ))}
        </g>
      ) : null}

      {/* Front & Rear Wheels */}
      {[54, 150].map((wx) => (
        <g key={wx} transform={`translate(${wx}, 57)`}>
          <circle cx="0" cy="0" r="14" fill="#0B192C" />
          <circle cx="0" cy="0" r="8.5" fill="#E2E8F0" />
          <motion.g
            style={CENTER_ORIGIN_STYLE}
            animate={wheelSpinTransition ? { rotate: 360 } : undefined}
            transition={wheelSpinTransition}
          >
            <line x1="-6" y1="0" x2="6" y2="0" stroke="#475569" strokeWidth="1.6" />
            <line x1="0" y1="-6" x2="0" y2="6" stroke="#475569" strokeWidth="1.6" />
          </motion.g>
          <circle cx="0" cy="0" r="3" fill="#0F2447" />
        </g>
      ))}
    </g>
  );
}

function RescueVanSvg({
  x = 0,
  y = 0,
  scale = 1,
  headlightBeam = false,
  wheelsSpinning = false,
  prefersReducedMotion = false,
}: {
  x?: number;
  y?: number;
  scale?: number;
  headlightBeam?: boolean;
  wheelsSpinning?: boolean;
  prefersReducedMotion?: boolean;
}) {
  const wheelSpinTransition =
    wheelsSpinning && !prefersReducedMotion
      ? { duration: 0.7, repeat: Infinity, ease: "linear" as const }
      : undefined;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {headlightBeam ? (
        <polygon
          points="137,33 215,18 215,52 137,40"
          fill="rgba(254, 240, 138, 0.36)"
        />
      ) : null}

      <ellipse cx="76" cy="56" rx="70" ry="7.5" fill="rgba(11, 25, 44, 0.25)" />

      {/* Van body */}
      <path
        d="M 10 46 L 10 14 Q 10 6 18 6 L 96 6 Q 106 6 112 14 L 130 24 Q 138 28 138 38 L 138 46 Q 138 51 132 51 L 122 51 A 13 13 0 0 0 96 51 L 46 51 A 13 13 0 0 0 20 51 L 14 51 Q 10 51 10 46 Z"
        fill="#0F2447"
        stroke="#0B192C"
        strokeWidth="1.6"
      />

      {/* Crisp ROADIX Red rescue stripe */}
      <path d="M 11 31 L 136 31 L 136 37 L 11 37 Z" fill="#DC2626" />

      {/* Roof beacon bar with center-origin pulse */}
      <rect x="64" y="1" width="22" height="5.5" rx="2.5" fill="#DC2626" />
      <motion.circle
        cx="75"
        cy="3"
        r="9"
        fill="#DC2626"
        style={CENTER_ORIGIN_STYLE}
        initial={
          prefersReducedMotion ? { opacity: 0.35 } : { opacity: 0.15, scale: 0.85 }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 0.35 }
            : { opacity: [0.15, 0.65, 0.15], scale: [0.85, 1.35, 0.85] }
        }
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 1.1, repeat: Infinity, ease: "easeInOut" }
        }
      />

      {/* Cab windshield & white badge */}
      <path d="M 96 11 L 109 11 L 124 24 L 96 24 Z" fill="#DBEAFE" />
      <rect x="24" y="13" width="46" height="12" rx="3" fill="#FFFFFF" opacity="0.95" />
      <rect x="29" y="17" width="14" height="4" rx="2" fill="#DC2626" />
      <rect x="46" y="17" width="18" height="4" rx="2" fill="#0F2447" />

      {/* Headlight */}
      <rect x="132" y="34" width="6" height="5" rx="2" fill="#FEF08A" />

      {/* Wheels */}
      {[33, 109].map((wx) => (
        <g key={wx} transform={`translate(${wx}, 50)`}>
          <circle cx="0" cy="0" r="11" fill="#0B192C" />
          <circle cx="0" cy="0" r="6.5" fill="#E2E8F0" />
          <motion.g
            style={CENTER_ORIGIN_STYLE}
            animate={wheelSpinTransition ? { rotate: 360 } : undefined}
            transition={wheelSpinTransition}
          >
            <line x1="-4.5" y1="0" x2="4.5" y2="0" stroke="#475569" strokeWidth="1.5" />
            <line x1="0" y1="-4.5" x2="0" y2="4.5" stroke="#475569" strokeWidth="1.5" />
          </motion.g>
          <circle cx="0" cy="0" r="2.2" fill="#0F2447" />
        </g>
      ))}
    </g>
  );
}

function SceneBreakdown({ prefersReducedMotion }: SceneProps) {
  return (
    <motion.div
      key="scene-breakdown"
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.12 : 0.3, ease: ROADIX_EASE }}
      className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#DCE6F5] via-[#C6D5EB] to-[#0F2447]"
    >
      <svg
        viewBox="0 0 680 360"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="skyDusk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E6EEF9" />
            <stop offset="55%" stopColor="#CBD8EC" />
            <stop offset="100%" stopColor="#94A9CA" />
          </linearGradient>
          <linearGradient id="lampGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="680" height="215" fill="url(#skyDusk)" />

        {/* Dusk sun / horizon glow */}
        <circle cx="535" cy="96" r="64" fill="#FFFFFF" opacity="0.55" />

        {/* Layered Dhaka city silhouette */}
        <g opacity="0.5" fill="#94A3B8">
          <rect x="24" y="128" width="32" height="72" rx="4" />
          <rect x="64" y="108" width="40" height="92" rx="4" />
          <rect x="112" y="138" width="28" height="62" rx="4" />
          <rect x="148" y="118" width="46" height="82" rx="4" />
          <rect x="435" y="114" width="36" height="86" rx="4" />
          <rect x="478" y="96" width="46" height="104" rx="4" />
          <rect x="530" y="128" width="32" height="72" rx="4" />
          <rect x="568" y="112" width="40" height="88" rx="4" />
          <rect x="614" y="134" width="34" height="66" rx="4" />
        </g>

        {/* Elevated Banani Flyover Curve */}
        <path
          d="M 0 182 Q 340 156 680 184 L 680 202 L 0 202 Z"
          fill="#64748B"
          opacity="0.42"
        />

        {/* Concrete highway barrier & median */}
        <rect x="0" y="196" width="680" height="16" fill="#CBD5E1" />
        <line x1="0" y1="204" x2="680" y2="204" stroke="#64748B" strokeWidth="2" />

        {/* Main Expressway Asphalt */}
        <rect x="0" y="212" width="680" height="148" fill="#1E293B" />

        {/* Safe shoulder zone */}
        <rect x="0" y="294" width="680" height="66" fill="#0B192C" opacity="0.72" />
        <line x1="0" y1="294" x2="680" y2="294" stroke="#F8FAFC" strokeWidth="2.5" opacity="0.9" />

        {/* Passing distant traffic taillight streaks in outer lane */}
        {!prefersReducedMotion ? (
          <motion.g
            animate={{ x: [680, -240] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
          >
            <rect x="0" y="226" width="82" height="3.5" rx="2" fill="#EF4444" opacity="0.65" />
            <rect x="210" y="232" width="58" height="3" rx="1.5" fill="#F8FAFC" opacity="0.45" />
          </motion.g>
        ) : null}

        {/* Animated dashed traffic lane markers */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { x: [-80, 0] }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 1.8, repeat: Infinity, ease: "linear" }
          }
        >
          {[-40, 40, 120, 200, 280, 360, 440, 520, 600, 680].map((lx) => (
            <rect
              key={lx}
              x={lx}
              y="252"
              width="42"
              height="4.5"
              rx="2"
              fill="#E2E8F0"
              opacity="0.55"
            />
          ))}
        </motion.g>

        {/* Streetlight poles + warm light cones */}
        {[120, 370, 610].map((px) => (
          <g key={px}>
            <polygon
              points={`${px + 18},133 ${px - 22},216 ${px + 66},216`}
              fill="url(#lampGlow)"
            />
            <line x1={px} y1="128" x2={px} y2="212" stroke="#475569" strokeWidth="3" />
            <path d={`M ${px} 128 Q ${px + 14} 122 ${px + 26} 128`} stroke="#475569" strokeWidth="3" fill="none" />
            <ellipse cx={px + 24} cy="131" rx="7" ry="3" fill="#FEF08A" />
          </g>
        ))}

        {/* Stranded motorist safely behind shoulder holding illuminated ROADIX phone */}
        <g transform="translate(178, 232)">
          <ellipse cx="14" cy="64" rx="12" ry="3.5" fill="rgba(11,25,44,0.38)" />
          <rect x="7" y="34" width="14" height="24" rx="6" fill="#334155" />
          <circle cx="14" cy="21" r="8" fill="#F8FAFC" />
          <path d="M 18 39 L 29 33" stroke="#F8FAFC" strokeWidth="4" strokeLinecap="round" />
          <rect x="27" y="25" width="7" height="11" rx="2" fill="#DC2626" />
          <rect x="28.5" y="26.5" width="4" height="7" rx="1" fill="#FEF2F2" />
        </g>

        {/* Motorist sedan pulling onto shoulder */}
        <motion.g
          initial={prefersReducedMotion ? { x: 0, y: 0 } : { x: -75, y: -16 }}
          animate={{ x: 0, y: 0 }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 0.9, ease: ROADIX_EASE }
          }
        >
          <SedanSvg
            x={258}
            y={238}
            hoodOpen
            hazardsActive
            prefersReducedMotion={prefersReducedMotion}
          />
        </motion.g>
      </svg>

      {/* Top-Left Frosted Non-Overlapping Status Callout */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: prefersReducedMotion ? 0 : 0.15, ease: ROADIX_EASE }}
        className="surface-frosted pointer-events-none relative z-10 m-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-2.5 rounded-2xl border border-roadix-navy/15 px-3 py-2 shadow-soft-md sm:m-5 sm:px-3.5 sm:py-2.5"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-amber-50 text-amber-700">
          <Car className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-sans text-xs font-semibold text-roadix-navy-deep sm:text-sm">
            Engine stalled · Pulled over safely
          </p>
          <p className="truncate font-sans text-[11px] text-slate-600 sm:text-xs">
            Banani Overpass Shoulder
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

function SceneSelectLocation({ prefersReducedMotion }: SceneProps) {
  return (
    <motion.div
      key="scene-select-location"
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.12 : 0.3, ease: ROADIX_EASE }}
      className="relative flex h-full w-full items-center justify-between gap-2.5 overflow-hidden bg-[#EEF3FA] p-3 sm:gap-5 sm:p-5"
    >
      {/* Rich Banani Street Grid & Concentric Pin Backdrop */}
      <svg
        viewBox="0 0 680 360"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <rect width="680" height="360" fill="#EFF4FB" />
        {/* Banani Lake & Parks */}
        <path d="M 555 0 Q 515 150 580 360 L 680 360 L 680 0 Z" fill="#CFE2FA" opacity="0.85" />
        <rect x="335" y="18" width="128" height="44" rx="12" fill="#D1FAE5" opacity="0.7" />

        {/* Urban City Blocks */}
        <rect x="335" y="72" width="132" height="40" rx="10" fill="#DCE5F2" />
        <rect x="335" y="136" width="138" height="76" rx="12" fill="#DCE5F2" />
        <rect x="335" y="236" width="142" height="90" rx="12" fill="#DCE5F2" />
        <rect x="502" y="136" width="66" height="76" rx="12" fill="#DCE5F2" />

        {/* Arterial Roads */}
        <path d="M 275 122 H 640 M 275 224 H 640 M 488 0 V 360 M 320 0 V 360" stroke="#FFFFFF" strokeWidth="14" />
        <path d="M 275 122 H 640 M 275 224 H 640 M 488 0 V 360 M 320 0 V 360" stroke="#CBD5E1" strokeWidth="1.5" />

        {/* Subtle Road Name Labels */}
        <text x="352" y="116" fill="#64748B" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
          ROAD 11 · BANANI
        </text>
        <text x="352" y="218" fill="#64748B" fontSize="9" fontWeight="600" fontFamily="sans-serif">
          KAMAL ATATURK AVE
        </text>

        {/* Concentric GPS Ping Rings centered precisely around (488, 174) */}
        {[0, 1].map((idx) => (
          <motion.circle
            key={idx}
            cx="488"
            cy="174"
            r="26"
            stroke="#DC2626"
            strokeWidth="2.2"
            fill="rgba(220, 38, 38, 0.1)"
            style={CENTER_ORIGIN_STYLE}
            initial={
              prefersReducedMotion ? { scale: 1.5, opacity: 0.3 } : { scale: 0.45, opacity: 0.75 }
            }
            animate={
              prefersReducedMotion
                ? { scale: 1.5, opacity: 0.3 }
                : { scale: [0.45, 2.3], opacity: [0.75, 0] }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : { duration: 2.0, delay: idx * 0.85, repeat: Infinity, ease: "easeOut" }
            }
          />
        ))}

        {/* Dropped Pin SVG */}
        <motion.g
          initial={prefersReducedMotion ? { y: 0, opacity: 1 } : { y: -28, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={
            prefersReducedMotion
              ? undefined
              : { type: "spring", stiffness: 260, damping: 18, delay: 0.25 }
          }
        >
          <ellipse cx="488" cy="176" rx="14" ry="5" fill="rgba(11, 25, 44, 0.26)" />
          <path
            d="M 488 122 C 472 122 460 134 460 149 C 460 166 488 176 488 176 C 488 176 516 166 516 149 C 516 134 504 122 488 122 Z"
            fill="#DC2626"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <circle cx="488" cy="148" r="8.5" fill="#FFFFFF" />
          <circle cx="488" cy="148" r="4" fill="#0F2447" />
        </motion.g>
      </svg>

      {/* Left: Sleek Concentric Phone Card */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: ROADIX_EASE }}
        className="relative z-10 w-[166px] shrink-0 rounded-[20px] border-2 border-roadix-navy bg-white p-2.5 shadow-soft-lg sm:w-[232px] sm:rounded-[22px] sm:p-3.5"
      >
        <div className="mb-2 flex items-center justify-between border-b border-border/80 pb-1.5">
          <span className="font-display text-[11px] font-bold text-roadix-navy-deep sm:text-xs">
            What happened?
          </span>
          <span className="h-1.5 w-6 rounded-full bg-slate-200" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
          {EXPLAINER_PROBLEM_CHIPS.map((chip) => {
            const Icon =
              chip.id === "battery"
                ? BatteryCharging
                : chip.id === "tire"
                  ? Disc
                  : chip.id === "engine"
                    ? Wrench
                    : Truck;
            return (
              <div
                key={chip.id}
                className={`relative flex flex-col items-start gap-1 rounded-[10px] border p-2 transition-colors ${
                  chip.selected
                    ? "border-roadix-navy bg-roadix-navy text-white shadow-soft-xs"
                    : "border-border bg-[#F8FAFC] text-roadix-navy"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      chip.selected ? "text-red-300" : "text-roadix-navy"
                    }`}
                    aria-hidden="true"
                  />
                  {chip.selected ? (
                    <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-roadix-red text-white">
                      <AnimatedCheckmark className="h-2.5 w-2.5" strokeWidth={2.8} />
                    </span>
                  ) : null}
                </div>
                <span className="font-sans text-[10px] font-semibold leading-tight sm:text-[11px]">
                  {chip.label}
                </span>
              </div>
            );
          })}
        </div>

        <motion.div
          initial={prefersReducedMotion ? { scale: 1 } : { scale: 0.97 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3, delay: prefersReducedMotion ? 0 : 0.25, ease: ROADIX_EASE }}
          className="mt-2.5 flex items-center justify-center gap-1.5 rounded-[10px] bg-roadix-red px-2.5 py-2 font-sans text-[10px] font-semibold text-white shadow-red-cta sm:text-xs"
        >
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Location Shared</span>
        </motion.div>
      </motion.div>

      {/* Right: Pinned Spot Badge anchored cleanly */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: prefersReducedMotion ? 0 : 0.35, ease: ROADIX_EASE }}
        className="surface-frosted pointer-events-none relative z-10 mt-auto ml-auto flex min-w-0 max-w-[155px] flex-1 items-center gap-2 rounded-2xl border border-roadix-navy/15 px-2.5 py-2 shadow-soft-md sm:max-w-xs sm:flex-none sm:px-3.5 sm:py-2.5"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-sans text-[11px] font-semibold text-roadix-navy-deep sm:text-xs">
            Banani Road 11
          </p>
          <p className="truncate font-sans text-[10px] text-slate-600 sm:text-[11px]">
            Pin confirmed
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

const RADAR_CENTER = { x: 340, y: 182 } as const;

const RADAR_WORKSHOP_NODES: ReadonlyArray<{
  id: (typeof EXPLAINER_NEARBY_WORKSHOPS)[number]["id"];
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  labelAlign: "start" | "middle" | "end";
  shortLabel: string;
}> = [
  {
    id: "mohakhali",
    x: 226,
    y: 226,
    labelX: 226,
    labelY: 252,
    labelAlign: "middle",
    shortLabel: "Mohakhali",
  },
  {
    id: "gulshan",
    x: 434,
    y: 206,
    labelX: 434,
    labelY: 232,
    labelAlign: "middle",
    shortLabel: "Gulshan",
  },
  {
    id: "banani",
    x: 392,
    y: 142,
    labelX: 414,
    labelY: 132,
    labelAlign: "start",
    shortLabel: "Closest",
  },
];

const RADAR_COMPASS_TICKS = Array.from({ length: 24 }, (_, idx) => {
  const angle = (idx * 15 * Math.PI) / 180;
  const isMajor = idx % 6 === 0;
  const innerR = isMajor ? 148 : 152;
  const outerR = 158;
  return {
    idx,
    isMajor,
    x1: Math.round((RADAR_CENTER.x + Math.cos(angle) * innerR) * 10) / 10,
    y1: Math.round((RADAR_CENTER.y + Math.sin(angle) * innerR) * 10) / 10,
    x2: Math.round((RADAR_CENTER.x + Math.cos(angle) * outerR) * 10) / 10,
    y2: Math.round((RADAR_CENTER.y + Math.sin(angle) * outerR) * 10) / 10,
  };
});

function SceneFindMechanic({ prefersReducedMotion }: SceneProps) {
  const matchedWorkshop =
    EXPLAINER_NEARBY_WORKSHOPS.find((ws) => ws.matched) ??
    EXPLAINER_NEARBY_WORKSHOPS[0];

  return (
    <motion.div
      key="scene-find-mechanic"
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.12 : 0.3, ease: ROADIX_EASE }}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#EFF4FB] p-3 sm:p-5"
    >
      {/* Architectural Dhaka Street Map + Precision Radar Scope */}
      <svg
        viewBox="0 0 680 360"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <radialGradient id="radarLensFill" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(15, 36, 71, 0.13)" />
            <stop offset="60%" stopColor="rgba(15, 36, 71, 0.06)" />
            <stop offset="100%" stopColor="rgba(15, 36, 71, 0.015)" />
          </radialGradient>
          <linearGradient id="radarSweepBeam" x1="1" y1="0.2" x2="0" y2="0.85">
            <stop offset="0%" stopColor="rgba(15, 36, 71, 0.24)" />
            <stop offset="55%" stopColor="rgba(22, 51, 97, 0.08)" />
            <stop offset="100%" stopColor="rgba(22, 51, 97, 0)" />
          </linearGradient>
          <linearGradient id="radarMatchArc" x1="340" y1="182" x2="392" y2="142" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <filter id="pinShadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#0B192C" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Consistent Light Map Base (matching Steps 2 & 4) */}
        <rect width="680" height="360" fill="#EFF4FB" />

        {/* Urban City Blocks */}
        <rect x="40" y="34" width="128" height="84" rx="14" fill="#DCE5F2" />
        <rect x="192" y="28" width="104" height="72" rx="14" fill="#E3EAF4" />
        <rect x="378" y="26" width="132" height="74" rx="14" fill="#DCE5F2" />
        <rect x="536" y="36" width="108" height="92" rx="14" fill="#E3EAF4" />
        <rect x="48" y="240" width="132" height="86" rx="14" fill="#E3EAF4" />
        <rect x="498" y="238" width="142" height="88" rx="14" fill="#DCE5F2" />

        {/* Banani Lake Water Feature */}
        <path
          d="M 468 128 C 492 142, 502 182, 496 226 C 488 268, 526 298, 588 320 L 680 320 L 680 120 Z"
          fill="#CFE2FA"
          opacity="0.72"
        />

        {/* Crisp Architectural Street Grid */}
        <path
          d="M 0 118 H 680 M 0 226 H 680 M 176 0 V 360 M 340 0 V 360 M 498 0 V 360"
          stroke="#FFFFFF"
          strokeWidth="12"
        />
        <path
          d="M 0 118 H 680 M 0 226 H 680 M 176 0 V 360 M 340 0 V 360 M 498 0 V 360"
          stroke="#CBD5E1"
          strokeWidth="1.2"
        />
        <path
          d="M 110 360 Q 230 280 340 182 T 565 62"
          stroke="#FFFFFF"
          strokeWidth="10"
          opacity="0.9"
        />

        {/* Unclipped Neighborhood Labels positioned strictly inside mobile-safe zone */}
        <text
          x="186"
          y="88"
          fill="#475569"
          fontSize="10"
          fontWeight="700"
          letterSpacing="0.08em"
          fontFamily="sans-serif"
        >
          MOHAKHALI
        </text>
        <text
          x="340"
          y="82"
          textAnchor="middle"
          fill="#334155"
          fontSize="10"
          fontWeight="700"
          letterSpacing="0.08em"
          fontFamily="sans-serif"
        >
          BANANI
        </text>
        <text
          x="492"
          y="88"
          textAnchor="end"
          fill="#475569"
          fontSize="10"
          fontWeight="700"
          letterSpacing="0.08em"
          fontFamily="sans-serif"
        >
          GULSHAN
        </text>

        {/* Precision Radar Scope Fill & Concentric Range Rings */}
        <circle
          cx={RADAR_CENTER.x}
          cy={RADAR_CENTER.y}
          r="158"
          fill="url(#radarLensFill)"
          stroke="rgba(15, 36, 71, 0.22)"
          strokeWidth="1.25"
        />
        <circle
          cx={RADAR_CENTER.x}
          cy={RADAR_CENTER.y}
          r="114"
          stroke="rgba(15, 36, 71, 0.2)"
          strokeWidth="1.15"
          strokeDasharray="4 4"
        />
        <circle
          cx={RADAR_CENTER.x}
          cy={RADAR_CENTER.y}
          r="68"
          stroke="rgba(15, 36, 71, 0.28)"
          strokeWidth="1.2"
        />

        {/* Delicate Crosshairs & Outer Compass Ticks */}
        <path
          d={`M ${RADAR_CENTER.x - 158} ${RADAR_CENTER.y} H ${RADAR_CENTER.x + 158} M ${RADAR_CENTER.x} ${RADAR_CENTER.y - 158} V ${RADAR_CENTER.y + 158}`}
          stroke="rgba(15, 36, 71, 0.1)"
          strokeWidth="1"
        />
        {RADAR_COMPASS_TICKS.map((tick) => (
          <line
            key={tick.idx}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke={tick.isMajor ? "rgba(15, 36, 71, 0.36)" : "rgba(15, 36, 71, 0.18)"}
            strokeWidth={tick.isMajor ? "1.5" : "1"}
          />
        ))}

        {/* Range Labels along East Horizontal Axis (always clear of bottom match card & mobile edges) */}
        <g fontFamily="monospace" fontSize="9.2" fontWeight="600" textAnchor="middle">
          <rect x="390" y="175" width="36" height="14" rx="7" fill="rgba(255,255,255,0.92)" stroke="rgba(15,36,71,0.12)" strokeWidth="0.8" />
          <text x="408" y="185" fill="#334155">
            1 km
          </text>
          <rect x="436" y="175" width="36" height="14" rx="7" fill="rgba(255,255,255,0.92)" stroke="rgba(15,36,71,0.12)" strokeWidth="0.8" />
          <text x="454" y="185" fill="#334155">
            2 km
          </text>
          <rect x="480" y="175" width="36" height="14" rx="7" fill="rgba(255,255,255,0.95)" stroke="rgba(15,36,71,0.16)" strokeWidth="0.8" />
          <text x="498" y="185" fill="#0F2447">
            3 km
          </text>
        </g>

        {/* Smooth Conical Sweep Beam centered on (340, 182) */}
        <g transform={`translate(${RADAR_CENTER.x}, ${RADAR_CENTER.y})`}>
          {prefersReducedMotion ? (
            <g transform="rotate(38)">
              <path
                d="M 0 0 L 0 -156 A 156 156 0 0 0 -116 -104 Z"
                fill="url(#radarSweepBeam)"
              />
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="-156"
                stroke="#0F2447"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />
            </g>
          ) : (
            <motion.g
              animate={{ rotate: 360 }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "linear" }}
            >
              <path
                d="M 0 0 L 0 -156 A 156 156 0 0 0 -116 -104 Z"
                fill="url(#radarSweepBeam)"
              />
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="-156"
                stroke="#0F2447"
                strokeOpacity="0.52"
                strokeWidth="1.6"
              />
            </motion.g>
          )}
        </g>

        {/* Expanding Discovery Ripple from Motorist Spot */}
        <motion.circle
          cx={RADAR_CENTER.x}
          cy={RADAR_CENTER.y}
          r="52"
          stroke="#DC2626"
          strokeWidth="1.8"
          fill="rgba(220, 38, 38, 0.06)"
          style={CENTER_ORIGIN_STYLE}
          initial={
            prefersReducedMotion ? { scale: 1.35, opacity: 0.25 } : { scale: 0.3, opacity: 0.65 }
          }
          animate={
            prefersReducedMotion
              ? { scale: 1.35, opacity: 0.25 }
              : { scale: [0.3, 2.8], opacity: [0.65, 0] }
          }
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 2.8, repeat: Infinity, ease: "easeOut" }
          }
        />

        {/* Animated Connection Arc to Nearest Verified Workshop */}
        <motion.path
          d={`M ${RADAR_CENTER.x} ${RADAR_CENTER.y} Q 360 150 392 142`}
          stroke="url(#radarMatchArc)"
          strokeWidth="3.2"
          strokeLinecap="round"
          initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.75, delay: 0.18, ease: ROADIX_EASE }}
        />

        {/* Verified Nearby Workshop Nodes (driven from EXPLAINER_NEARBY_WORKSHOPS) */}
        {RADAR_WORKSHOP_NODES.map((node) => {
          const workshop = EXPLAINER_NEARBY_WORKSHOPS.find((w) => w.id === node.id);
          if (!workshop) return null;

          if (workshop.matched) {
            return (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                <motion.g
                  style={CENTER_ORIGIN_STYLE}
                  initial={prefersReducedMotion ? { scale: 1, opacity: 1 } : { scale: 0.78, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.35, delay: prefersReducedMotion ? 0 : 0.25, ease: ROADIX_EASE }}
                >
                  <motion.circle
                    cx="0"
                    cy="0"
                    r="22"
                    fill="rgba(16, 185, 129, 0.2)"
                    style={CENTER_ORIGIN_STYLE}
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { scale: [1, 1.32, 1], opacity: [0.6, 0.2, 0.6] }
                    }
                    transition={
                      prefersReducedMotion
                        ? undefined
                        : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
                    }
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="13.5"
                    fill="#10B981"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    filter="url(#pinShadow)"
                  />
                  <path
                    d="M -4.8 0.2 L -1.4 3.6 L 5 -3.4"
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Crisp Nearby Match Callout tucked cleanly above the pin */}
                  <g transform="translate(-48, -42)">
                    <rect
                      x="0"
                      y="0"
                      width="96"
                      height="22"
                      rx="11"
                      fill="#FFFFFF"
                      stroke="#10B981"
                      strokeWidth="1.2"
                      filter="url(#pinShadow)"
                    />
                    <text
                      x="48"
                      y="14.5"
                      textAnchor="middle"
                      fill="#065F46"
                      fontSize="9.8"
                      fontWeight="700"
                      fontFamily="sans-serif"
                    >
                      {node.shortLabel} · {workshop.distance}
                    </text>
                  </g>
                </motion.g>
              </g>
            );
          }

          return (
            <g key={node.id}>
              <g transform={`translate(${node.x}, ${node.y})`}>
                <circle
                  cx="0"
                  cy="0"
                  r="10.5"
                  fill="#FFFFFF"
                  stroke="#0F2447"
                  strokeWidth="1.8"
                  filter="url(#pinShadow)"
                />
                <circle cx="0" cy="0" r="3.6" fill="#0F2447" />
              </g>
              <g transform={`translate(${node.labelX - 50}, ${node.labelY - 9})`}>
                <rect
                  x="0"
                  y="0"
                  width="100"
                  height="19"
                  rx="9.5"
                  fill="rgba(255, 255, 255, 0.92)"
                  stroke="rgba(15, 36, 71, 0.16)"
                  strokeWidth="1"
                />
                <text
                  x="50"
                  y="12.5"
                  textAnchor="middle"
                  fill="#0F2447"
                  fontSize="9.2"
                  fontWeight="600"
                  fontFamily="sans-serif"
                >
                  {node.shortLabel} · {workshop.distance}
                </text>
              </g>
            </g>
          );
        })}

        {/* Clear ROADIX Red Motorist Center Pin */}
        <g transform={`translate(${RADAR_CENTER.x}, ${RADAR_CENTER.y})`} filter="url(#pinShadow)">
          <circle cx="0" cy="0" r="14" fill="#DC2626" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="0" cy="0" r="4.5" fill="#FFFFFF" />
        </g>
      </svg>

      {/* Single Compact Top Status Chip (never crowds map or radar center) */}
      <div className="pointer-events-none relative z-10 flex items-center justify-between gap-2">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0.4, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: ROADIX_EASE }}
          className="surface-frosted inline-flex max-w-full items-center gap-2 rounded-full border border-roadix-navy/15 px-3 py-1.5 shadow-soft-sm"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-roadix-red"
          />
          <span className="truncate font-sans text-[11px] font-semibold text-roadix-navy-deep sm:text-xs">
            Scanning verified workshops within 3 km
          </span>
        </motion.div>
      </div>

      {/* Bottom Frosted Verified Match Card */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0.4, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: prefersReducedMotion ? 0 : 0.1, ease: ROADIX_EASE }}
        className="surface-frosted pointer-events-none relative z-10 mt-auto flex max-w-[18.5rem] items-center justify-between gap-3 rounded-2xl border border-roadix-navy/15 px-3 py-2.5 text-roadix-navy-deep shadow-soft-md sm:max-w-xs sm:px-3.5"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-emerald-50 text-emerald-700">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-xs font-bold text-roadix-navy-deep sm:text-sm">
              {matchedWorkshop.name}
            </p>
            <p className="truncate font-sans text-[11px] text-slate-600">
              Verified · {matchedWorkshop.distance} away
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-sans text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
          <Wrench className="h-2.5 w-2.5" aria-hidden="true" />
          Matched
        </span>
      </motion.div>
    </motion.div>
  );
}

function SceneMechanicTravels({ prefersReducedMotion }: SceneProps) {
  const travelTransition = prefersReducedMotion
    ? undefined
    : {
        duration: 3.4,
        repeat: Infinity,
        repeatDelay: 0.8,
        ease: ROADIX_EASE,
      };

  return (
    <motion.div
      key="scene-mechanic-travels"
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.12 : 0.3, ease: ROADIX_EASE }}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#EFF4FB] p-3 sm:p-5"
    >
      {/* Curved Route Corridor + Animated Rescue Van */}
      <svg
        viewBox="0 0 680 360"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <rect width="680" height="360" fill="#EFF4FB" />

        {/* Urban Shapes */}
        <rect x="44" y="42" width="170" height="90" rx="18" fill="#DCE5F2" />
        <rect x="455" y="218" width="185" height="96" rx="18" fill="#DCE5F2" />
        <path d="M 0 320 Q 200 285 380 360 L 0 360 Z" fill="#CFE2FA" opacity="0.65" />

        {/* Road base */}
        <path
          d="M 155 252 C 245 252, 285 189, 345 189 C 405 189, 440 126, 515 126"
          stroke="#FFFFFF"
          strokeWidth="28"
          strokeLinecap="round"
        />
        <path
          d="M 155 252 C 245 252, 285 189, 345 189 C 405 189, 440 126, 515 126"
          stroke="#CBD5E1"
          strokeWidth="2"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />

        {/* Animated Red Route Progress Path */}
        <motion.path
          d="M 155 252 C 245 252, 285 189, 345 189 C 405 189, 440 126, 515 126"
          stroke="#DC2626"
          strokeWidth="5"
          strokeLinecap="round"
          initial={prefersReducedMotion ? { pathLength: 0.75 } : { pathLength: 0.08 }}
          animate={
            prefersReducedMotion ? { pathLength: 0.75 } : { pathLength: [0.08, 0.88] }
          }
          transition={travelTransition}
        />

        {/* Workshop Origin Marker */}
        <g transform="translate(155, 252)">
          <circle cx="0" cy="0" r="14" fill="#0F2447" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="0" cy="0" r="4.5" fill="#FFFFFF" />
        </g>

        {/* Stranded Motorist Destination Marker */}
        <g transform="translate(515, 126)">
          <motion.circle
            cx="0"
            cy="0"
            r="22"
            stroke="#DC2626"
            strokeWidth="2"
            fill="rgba(220, 38, 38, 0.12)"
            style={CENTER_ORIGIN_STYLE}
            initial={
              prefersReducedMotion ? { scale: 1.2, opacity: 0.4 } : { scale: 0.7, opacity: 0.75 }
            }
            animate={
              prefersReducedMotion
                ? { scale: 1.2, opacity: 0.4 }
                : { scale: [0.7, 1.5], opacity: [0.75, 0] }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : { duration: 1.8, repeat: Infinity, ease: "easeOut" }
            }
          />
          <circle cx="0" cy="0" r="15" fill="#DC2626" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="0" cy="0" r="4.5" fill="#FFFFFF" />
        </g>

        {/* Moving ROADIX Rescue Van along the curved route */}
        <motion.g
          initial={prefersReducedMotion ? { x: 366, y: 118 } : { x: 97, y: 212 }}
          animate={
            prefersReducedMotion
              ? { x: 366, y: 118 }
              : {
                  x: [97, 203, 287, 366, 417],
                  y: [212, 180, 149, 118, 94],
                }
          }
          transition={travelTransition}
        >
          <RescueVanSvg
            scale={0.78}
            headlightBeam
            wheelsSpinning={!prefersReducedMotion}
            prefersReducedMotion={prefersReducedMotion}
          />
        </motion.g>
      </svg>

      {/* Top Acceptance Pill */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: ROADIX_EASE }}
        className="surface-frosted pointer-events-none relative z-10 inline-flex w-fit max-w-full items-center gap-2.5 rounded-2xl border border-emerald-200 px-3 py-2 shadow-soft-md sm:px-3.5"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <Check className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-sans text-xs font-semibold text-roadix-navy-deep">
            Accepted · Heading to you
          </p>
          <p className="truncate font-sans text-[11px] text-slate-600">
            Kamrul H. · Banani Auto Care
          </p>
        </div>
      </motion.div>

      {/* Bottom Route Progress Pill */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: prefersReducedMotion ? 0 : 0.2, ease: ROADIX_EASE }}
        className="surface-frosted pointer-events-none relative z-10 mt-auto ml-auto inline-flex max-w-full items-center gap-2 rounded-full border border-roadix-navy/15 px-3 py-1.5 font-sans text-[11px] font-semibold text-roadix-navy shadow-soft-sm sm:px-3.5 sm:text-xs"
      >
        <Navigation className="h-3.5 w-3.5 shrink-0 text-roadix-red" aria-hidden="true" />
        <span className="truncate">On the way to Banani Road 11</span>
      </motion.div>
    </motion.div>
  );
}

function SceneAssistanceReceived({ prefersReducedMotion }: SceneProps) {
  return (
    <motion.div
      key="scene-assistance-received"
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.12 : 0.3, ease: ROADIX_EASE }}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#E6EEF9] to-[#D6E2F5] p-3 sm:p-5"
    >
      {/* Roadside Rescue & Repaired Sedan Illustration */}
      <svg
        viewBox="0 0 680 360"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="sedanHeadlightGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g opacity="0.45" fill="#94A3B8">
          <rect x="30" y="130" width="38" height="75" rx="4" />
          <rect x="76" y="110" width="44" height="95" rx="4" />
          <rect x="128" y="140" width="32" height="65" rx="4" />
        </g>

        <rect x="0" y="206" width="680" height="14" fill="#CBD5E1" />
        <rect x="0" y="220" width="680" height="140" fill="#1E293B" />
        <rect x="0" y="290" width="680" height="70" fill="#0B192C" opacity="0.65" />
        <line x1="0" y1="290" x2="680" y2="290" stroke="#F8FAFC" strokeWidth="2" opacity="0.85" />

        {/* Parked ROADIX Rescue Van */}
        <RescueVanSvg
          x={145}
          y={252}
          scale={0.82}
          prefersReducedMotion={prefersReducedMotion}
        />

        {/* Friendly Mechanic beside Sedan */}
        <g transform="translate(268, 236)">
          <ellipse cx="14" cy="64" rx="12" ry="3.5" fill="rgba(11,25,44,0.35)" />
          <rect x="6" y="34" width="16" height="24" rx="6" fill="#0F2447" />
          <rect x="8" y="37" width="12" height="4" rx="2" fill="#DC2626" />
          <circle cx="14" cy="21" r="8" fill="#F1F5F9" />
          <path d="M 8 16 Q 14 10 20 16" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
        </g>

        {/* Road-ready Sedan gliding smoothly */}
        <motion.g
          initial={prefersReducedMotion ? { x: 0 } : { x: -10 }}
          animate={prefersReducedMotion ? { x: 0 } : { x: [0, 12, 0] }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <ellipse cx="395" cy="282" rx="102" ry="26" fill="rgba(16, 185, 129, 0.16)" />
          <SedanSvg
            x={300}
            y={236}
            hoodOpen={false}
            hazardsActive={false}
            headlightBeam
            wheelsSpinning={!prefersReducedMotion}
            prefersReducedMotion={prefersReducedMotion}
          />
        </motion.g>
      </svg>

      {/* Right-aligned Itemized BDT Quote & Approved First Card */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: ROADIX_EASE }}
        className="surface-frosted pointer-events-none relative z-10 ml-auto w-[228px] max-w-full rounded-2xl border border-roadix-navy/15 p-3 shadow-soft-lg sm:w-[290px] sm:p-3.5"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border/80 pb-2">
          <span className="font-display text-xs font-bold text-roadix-navy-deep sm:text-sm">
            Itemized Quote
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-sans text-[10px] font-semibold text-emerald-700 sm:text-[11px]">
            <AnimatedCheckmark className="h-3 w-3" strokeWidth={2.5} />
            Approved First
          </span>
        </div>

        <div className="mt-2 space-y-1.5">
          {EXPLAINER_QUOTE_ITEMS.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-2 text-[11px] sm:text-xs"
            >
              <span className="truncate text-slate-600">{item.label}</span>
              <span className="shrink-0 font-mono font-semibold text-roadix-navy-deep">
                {item.amount}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-2.5 flex items-center justify-between rounded-[11px] bg-roadix-navy px-3 py-2 text-white">
          <span className="font-sans text-[11px] font-semibold">Total Paid on Finish</span>
          <OdometerText value="৳1,450" className="font-mono text-sm font-semibold" />
        </div>
      </motion.div>

      {/* Bottom Completion & 5-Star Rating Pill */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0.25, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: prefersReducedMotion ? 0 : 0.08, ease: ROADIX_EASE }}
        className="pointer-events-none relative z-10 mt-auto flex flex-wrap items-center justify-between gap-2"
      >
        <div className="surface-frosted inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-white/95 px-3 py-1.5 font-sans text-[11px] font-semibold text-emerald-800 shadow-soft-md sm:text-xs">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Repair Complete · Back on the road</span>
        </div>

        <div className="surface-frosted inline-flex items-center gap-1 rounded-full border border-amber-300 bg-white/95 px-3 py-1.5 font-sans text-[11px] font-semibold text-amber-800 shadow-soft-md sm:text-xs">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
          <span>5.0 / 5</span>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function ExplainerScenes({
  stageId,
  prefersReducedMotion,
}: {
  stageId: ExplainerStageId;
  prefersReducedMotion: boolean;
}) {
  return (
    <div className="relative h-[290px] w-full overflow-hidden bg-[#EFF4FB] sm:h-[360px] lg:h-[400px]">
      <AnimatePresence mode="wait">
        {stageId === "breakdown" ? (
          <SceneBreakdown key="breakdown" prefersReducedMotion={prefersReducedMotion} />
        ) : stageId === "select-location" ? (
          <SceneSelectLocation
            key="select-location"
            prefersReducedMotion={prefersReducedMotion}
          />
        ) : stageId === "find-mechanic" ? (
          <SceneFindMechanic
            key="find-mechanic"
            prefersReducedMotion={prefersReducedMotion}
          />
        ) : stageId === "mechanic-travels" ? (
          <SceneMechanicTravels
            key="mechanic-travels"
            prefersReducedMotion={prefersReducedMotion}
          />
        ) : (
          <SceneAssistanceReceived
            key="assistance-received"
            prefersReducedMotion={prefersReducedMotion}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
