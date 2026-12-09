"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { GlitchText } from "@/components/ui/glitch-text";

const dispatchStages = [
  {
    code: "01",
    name: "Pin Location & Photos",
    summary:
      "Motorist signs in, confirms GPS or drags the OpenStreetMap pin to the exact roadside landmark, and attaches up to 3 diagnostic photos.",
    telemetry: "PIN 23.7937° N, 90.4066° E",
  },
  {
    code: "02",
    name: "Verified Mechanic Match",
    summary:
      "Only admin-verified mechanics who are online can inspect the open queue and atomically accept your roadside request.",
    telemetry: "MATCH SCORE 0.94 · VERIFIED",
  },
  {
    code: "03",
    name: "Itemized BDT Quote Lock",
    summary:
      "Mechanic enters labor, parts, and fees on arrival. Servicing remains server-locked until you explicitly approve the active quote.",
    telemetry: "QUOTE v1 · ৳1,450 · APPROVED",
  },
  {
    code: "04",
    name: "Sequential Rescue & Closure",
    summary:
      "Track arrival, servicing, and completion step by step, record settlement transparently, and submit a 1–5 star workshop rating.",
    telemetry: "STATUS: COMPLETED · RATED",
  },
] as const;

export function DispatchCanvasSection() {
  const [stageIndex, setStageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [stageTicks, setStageTicks] = useState<Record<string, number>>({});
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef(0);

  useEffect(() => {
    stageRef.current = stageIndex;
  }, [stageIndex]);

  useEffect(() => {
    if (!isPlaying) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = setInterval(() => {
      setStageIndex((prev) => (prev + 1) % dispatchStages.length);
    }, 3600);

    return () => clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(canvas);
    syncSize();

    const workshopNodes = [
      { rx: 0.22, ry: 0.24, score: "0.94", winner: true },
      { rx: 0.78, ry: 0.26, score: "0.81", winner: false },
      { rx: 0.26, ry: 0.78, score: "0.76", winner: false },
      { rx: 0.76, ry: 0.74, score: "0.88", winner: false },
    ];

    const renderFrame = (timeMs: number) => {
      const activeStage = stageRef.current;
      const t = reducedMotion ? 0.6 : (timeMs * 0.001) % 100;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.52;

      ctx.strokeStyle = "rgba(15, 36, 71, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, 16);
      ctx.lineTo(cx, height - 16);
      ctx.moveTo(16, cy);
      ctx.lineTo(width - 16, cy);
      ctx.stroke();

      [0.14, 0.26, 0.38].forEach((factor) => {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.min(width, height) * factor, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(15, 36, 71, 0.1)";
        ctx.stroke();
      });

      const pulse = reducedMotion ? 0.4 : (t * 0.65) % 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 14 + pulse * 38, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(220, 38, 38, ${Math.max(0.08, 0.55 - pulse * 0.5)})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (activeStage >= 1) {
        workshopNodes.forEach((node) => {
          const nx = width * node.rx;
          const ny = height * node.ry;

          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(nx, ny);
          ctx.lineTo(cx, cy);
          ctx.strokeStyle = node.winner
            ? "#0F2447"
            : "rgba(15, 36, 71, 0.22)";
          ctx.lineWidth = node.winner ? 1.75 : 1;
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = node.winner ? "#0F2447" : "#FFFFFF";
          ctx.strokeStyle = "#0F2447";
          ctx.lineWidth = 1.5;
          ctx.fillRect(nx - 6, ny - 6, 12, 12);
          ctx.strokeRect(nx - 6, ny - 6, 12, 12);

          if (node.winner) {
            ctx.save();
            ctx.setLineDash([3, 3]);
            ctx.strokeStyle = "#DC2626";
            ctx.strokeRect(nx - 14, ny - 14, 28, 28);
            ctx.restore();
          }

          ctx.font = "500 11px 'IBM Plex Mono', monospace";
          ctx.fillStyle = node.winner ? "#0B192C" : "#64748B";
          ctx.fillText(node.score, nx + 12, ny + 4);
        });
      }

      const winX = width * workshopNodes[0]!.rx;
      const winY = height * workshopNodes[0]!.ry;
      if (activeStage >= 2) {
        const midX = (winX + cx) / 2;
        const midY = (winY + cy) / 2;
        ctx.fillStyle = "#0F2447";
        ctx.fillRect(midX - 60, midY - 13, 120, 26);
        ctx.strokeStyle = "#DC2626";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(midX - 60, midY - 13, 120, 26);
        ctx.font = "600 10px 'IBM Plex Mono', monospace";
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText("QUOTE LOCKED ✓", midX - 46, midY + 3.5);
      }

      if (activeStage === 3) {
        const travel = reducedMotion ? 0.72 : (t * 0.45) % 1;
        const mx = winX + (cx - winX) * travel;
        const my = winY + (cy - winY) * travel;

        ctx.beginPath();
        ctx.moveTo(winX, winY);
        ctx.lineTo(mx, my);
        ctx.strokeStyle = "#DC2626";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = "#DC2626";
        ctx.fillRect(mx - 6, my - 6, 12, 12);
      }

      ctx.fillStyle = "#DC2626";
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.stroke();

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  const currentStage = dispatchStages[stageIndex] ?? dispatchStages[0];

  function bumpStageGlitch(code: string) {
    setStageTicks((prev) => ({ ...prev, [code]: (prev[code] ?? 0) + 1 }));
  }

  return (
    <section
      id="dispatch"
      className="border-b border-border bg-white px-5 py-20 sm:px-10 lg:px-14 lg:py-24"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-medium tracking-[0.12em] text-roadix-red uppercase">
            [ 04 {"//"} HOW IT WORKS ]
          </p>
          <h2 className="mt-2 font-display text-3xl leading-[1.12] font-semibold tracking-[-0.025em] text-roadix-navy-deep sm:text-[2.15rem]">
            Four gated stages from SOS to verified repair
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-2 border border-border bg-white px-3.5 py-2 font-mono text-xs font-medium tracking-[0.1em] text-roadix-navy uppercase transition hover:border-roadix-navy"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5 text-roadix-red" aria-hidden="true" />
              <GlitchText text="Pause Simulation" />
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-roadix-red" aria-hidden="true" />
              <GlitchText text="Resume Simulation" />
            </>
          )}
        </button>
      </div>

      <div className="grid items-center gap-10 lg:grid-cols-12">
        {/* Left: Live Blueprint Dispatch Radar Canvas with Red L-Brackets */}
        <div className="lg:col-span-7">
          <div className="bg-blueprint-grid relative aspect-4/3 w-full border border-roadix-navy/25 bg-[#f8fafc]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-px -left-px z-10 h-6 w-6 border-t-2 border-l-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-px -right-px z-10 h-6 w-6 border-t-2 border-r-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-px -left-px z-10 h-6 w-6 border-b-2 border-l-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-px -bottom-px z-10 h-6 w-6 border-r-2 border-b-2 border-roadix-red"
            />

            <div className="pointer-events-none absolute top-3.5 left-4 z-10 font-mono text-[11px] font-medium tracking-[0.08em] text-roadix-navy uppercase">
              [ DHAKA DISPATCH RADAR ]
            </div>

            <div className="pointer-events-none absolute right-4 bottom-3.5 z-10 flex items-center gap-2 bg-white/90 px-2.5 py-1 font-mono text-[11px] font-medium tracking-[0.06em] text-roadix-navy uppercase">
              <span className="h-2 w-2 bg-roadix-red" aria-hidden="true" />
              <span>
                STAGE {currentStage.code}/04 · {currentStage.telemetry}
              </span>
            </div>

            <canvas
              ref={canvasRef}
              aria-label="Interactive ROADIX 4-stage roadside dispatch radar"
              className="h-full w-full"
            />
          </div>
        </div>

        {/* Right: Reticle + Stage Detail + Clickable Stage Tabs */}
        <div className="space-y-6 lg:col-span-5">
          <div className="flex items-center gap-3">
            <svg
              width="36"
              height="36"
              viewBox="0 0 36 36"
              fill="none"
              aria-hidden="true"
              className="animate-reticle shrink-0 text-roadix-navy"
            >
              <circle
                cx="18"
                cy="18"
                r="15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <circle cx="18" cy="18" r="4" fill="#DC2626" />
            </svg>
            <div>
              <p className="font-mono text-xs font-medium tracking-[0.08em] text-roadix-red uppercase">
                STAGE {currentStage.code}
              </p>
              <h3 className="font-display text-xl leading-[1.2] font-semibold tracking-[-0.02em] text-roadix-navy-deep sm:text-[1.45rem]">
                {currentStage.name}
              </h3>
            </div>
          </div>

          <p className="text-[15px] leading-[1.68] tracking-[-0.005em] text-muted-foreground">
            {currentStage.summary}
          </p>

          <div className="divide-y divide-border border-t border-b border-border">
            {dispatchStages.map((stage, idx) => {
              const active = idx === stageIndex;
              return (
                <button
                  key={stage.code}
                  type="button"
                  onMouseEnter={() => bumpStageGlitch(stage.code)}
                  onFocus={() => bumpStageGlitch(stage.code)}
                  onClick={() => {
                    setStageIndex(idx);
                    setIsPlaying(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-3.5 text-left transition ${
                    active
                      ? "bg-roadix-navy text-white"
                      : "bg-white text-roadix-navy/75 hover:bg-[#f8fafc] hover:text-roadix-navy-deep"
                  }`}
                >
                  <span className="flex items-center gap-3 font-mono text-xs font-medium tracking-[0.09em] uppercase">
                    <span
                      className={active ? "text-red-400" : "text-roadix-navy/45"}
                    >
                      {stage.code}
                    </span>
                    <GlitchText text={stage.name} trigger={stageTicks[stage.code]} />
                  </span>
                  <span
                    className={`h-2 w-2 ${
                      active ? "bg-roadix-red" : "bg-border"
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
