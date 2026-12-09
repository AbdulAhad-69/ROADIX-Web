"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#_";

interface GlitchTextProps {
  text: string;
  trigger?: number;
  className?: string;
}

export function GlitchText({ text, trigger, className }: GlitchTextProps) {
  const [scrambled, setScrambled] = useState<string | null>(null);
  const frameRef = useRef<number | null>(null);
  const lastTriggerRef = useRef<number | undefined>(trigger);

  const runGlitch = useCallback(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);

    let tick = 0;
    const totalTicks = Math.min(20, Math.max(10, Math.ceil(text.length * 1.15)));

    const step = () => {
      tick += 1;
      const revealedCount = Math.floor((tick / totalTicks) * text.length);
      const next = text
        .split("")
        .map((ch, idx) => {
          if (ch === " " || ch === "/" || ch === "&" || ch === "·") return ch;
          if (idx < revealedCount) return ch;
          const glyph =
            SCRAMBLE_GLYPHS[(idx * 7 + tick * 5) % SCRAMBLE_GLYPHS.length] ?? ch;
          return /[a-z]/.test(ch) ? glyph.toLowerCase() : glyph;
        })
        .join("");

      setScrambled(next);

      if (tick < totalTicks) {
        frameRef.current = requestAnimationFrame(step);
      } else {
        setScrambled(null);
        frameRef.current = null;
      }
    };

    frameRef.current = requestAnimationFrame(step);
  }, [text]);

  useEffect(() => {
    if (trigger !== undefined && trigger !== lastTriggerRef.current) {
      lastTriggerRef.current = trigger;
      const raf = requestAnimationFrame(runGlitch);
      return () => cancelAnimationFrame(raf);
    }
  }, [trigger, runGlitch]);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const isGlitching = scrambled !== null;

  return (
    <span
      onMouseEnter={runGlitch}
      onFocus={runGlitch}
      className={cn("inline-block", isGlitching && "glitch-flash", className)}
    >
      {scrambled ?? text}
    </span>
  );
}
