import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { EXPLAINER_STAGES } from "@/features/home/explainer/explainer-data";

const FORBIDDEN_JARGON = [
  /\bhud\b/i,
  /\btactical\b/i,
  /\btelemetry\b/i,
  /\breticle\b/i,
  /\block-on\b/i,
  /\bpayload\b/i,
];

const FORBIDDEN_LEGACY_TOKENS = [
  "chamfer-sm",
  "chamfer-md",
  "--radius: 0px",
  "PixelChevron",
];

describe("5-Stage How It Works Animated Explainer", () => {
  it("defines all 5 canonical workflow stages in exact order", () => {
    expect(EXPLAINER_STAGES).toHaveLength(5);
    expect(EXPLAINER_STAGES.map((stage) => stage.id)).toEqual([
      "breakdown",
      "select-location",
      "find-mechanic",
      "mechanic-travels",
      "assistance-received",
    ]);
    expect(EXPLAINER_STAGES.map((stage) => stage.stepNumber)).toEqual([
      1, 2, 3, 4, 5,
    ]);
  });

  it("provides clear human-centered copy with zero HUD or tactical jargon", () => {
    for (const stage of EXPLAINER_STAGES) {
      const fields = [
        stage.title,
        stage.shortTitle,
        stage.summary,
        stage.previewTag,
        stage.statusLabel,
        stage.locationLabel,
        stage.highlightText,
      ];

      for (const value of fields) {
        expect(value.trim().length).toBeGreaterThan(0);
        for (const pattern of FORBIDDEN_JARGON) {
          expect(value).not.toMatch(pattern);
        }
      }
    }
  });

  it("avoids sharp chamfer/pixel legacy tokens across all explainer files", () => {
    const files = [
      "src/features/home/DispatchCanvasSection.tsx",
      "src/features/home/explainer/explainer-data.ts",
      "src/features/home/explainer/ExplainerScenes.tsx",
    ];

    for (const relativePath of files) {
      const source = readFileSync(resolve(process.cwd(), relativePath), "utf8");
      for (const token of FORBIDDEN_LEGACY_TOKENS) {
        expect(source).not.toContain(token);
      }
    }
  });

  it("wires section anchor, accessible tablist/tabpanel semantics, and reduced-motion hook", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/features/home/DispatchCanvasSection.tsx"),
      "utf8",
    );

    expect(source).toContain('id="dispatch"');
    expect(source).toContain('role="tablist"');
    expect(source).toContain('role="tab"');
    expect(source).toContain('role="tabpanel"');
    expect(source).toContain("aria-live=");
    expect(source).toContain("usePrefersReducedMotion");
    expect(source).toContain("Sample walkthrough — not live tracking");
  });
});
