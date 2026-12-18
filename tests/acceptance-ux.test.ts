import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { AlertBanner, EmptyState } from "@/components/ui/feedback";
import { Input, Select, Textarea } from "@/components/ui/input";
import { ToastProvider } from "@/components/ui/toast";

const ROOT = process.cwd();
const SRC_ROOT = resolve(ROOT, "src");

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      results.push(...collectSourceFiles(fullPath));
    } else if (/\.(ts|tsx|css)$/.test(entry)) {
      results.push(fullPath);
    }
  }
  return results;
}

describe("Softened UX, Feedback & Guardrail Acceptance Criteria", () => {
  it("removes all L-bracket sharp corner overlays across src/", () => {
    const lBracketPatterns = [
      /border-t-2\s+border-l-2/,
      /border-t-2\s+border-r-2/,
      /border-b-2\s+border-l-2/,
      /border-b-2\s+border-r-2/,
    ];
    const violations: string[] = [];

    for (const filePath of collectSourceFiles(SRC_ROOT)) {
      const content = readFileSync(filePath, "utf8");
      for (const pattern of lBracketPatterns) {
        if (pattern.test(content)) {
          violations.push(`${relative(ROOT, filePath)} matched ${pattern}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("defines softened 60-30-10 tokens, concentric radii, shadows, and reduced-motion rules in globals.css", () => {
    const css = readFileSync(resolve(SRC_ROOT, "app/globals.css"), "utf8");

    expect(css).toContain("--background: #ffffff;");
    expect(css).toContain("--primary: #0f2447;");
    expect(css).toContain("--foreground: #0b192c;");
    expect(css).toContain("--brand-red: #dc2626;");
    expect(css).toContain("--radius: 0.75rem;");
    expect(css).toContain("--radius-control-inner: 0.4375rem;");
    expect(css).toContain("--radius-card: 1rem;");
    expect(css).toContain("--radius-panel: 1.25rem;");
    expect(css).toContain("--radius-shell: 1.5rem;");
    expect(css).toContain("Plus Jakarta Sans Variable");
    expect(css).toContain("DM Sans Variable");
    expect(css).toContain("IBM Plex Mono");
    expect(css).toContain(".surface-frosted");
    expect(css).toContain("--shadow-soft-sm:");
    expect(css).toContain("--shadow-red-cta:");
    expect(css).toContain("--color-status-success-bg:");
    expect(css).toContain("--color-status-warning-bg:");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });

  it("renders ChamferButton with softened geometry and loading/disabled accessibility contracts", () => {
    const loadingHtml = renderToStaticMarkup(
      React.createElement(ChamferButton, {
        label: "Sending Request",
        loading: true,
        variant: "emergency",
      }),
    );
    expect(loadingHtml).toContain("rounded-xl");
    expect(loadingHtml).toContain("min-h-11");
    expect(loadingHtml).toContain("disabled");
    expect(loadingHtml).toContain('aria-busy="true"');
    expect(loadingHtml).not.toContain("chamfer-sm");

    const blockedLinkHtml = renderToStaticMarkup(
      React.createElement(ChamferButton, {
        label: "Request Roadside Help",
        href: "/sos",
        disabled: true,
        size: "lg",
      }),
    );
    expect(blockedLinkHtml).toContain('href="/sos"');
    expect(blockedLinkHtml).toContain('aria-disabled="true"');
    expect(blockedLinkHtml).toContain("min-h-12");
  });

  it("renders softened UI primitives and feedback banners with semantic roles", () => {
    const buttonHtml = renderToStaticMarkup(
      React.createElement(Button, { loading: true, variant: "emergency" }, "Submit"),
    );
    expect(buttonHtml).toContain("rounded-xl");
    expect(buttonHtml).toContain("disabled");
    expect(buttonHtml).toContain('aria-busy="true"');

    const badgeHtml = renderToStaticMarkup(
      React.createElement(Badge, { variant: "softRed", dot: true }, "Emergency"),
    );
    expect(badgeHtml).toContain("rounded-full");

    const cardHtml = renderToStaticMarkup(
      React.createElement(
        Card,
        null,
        React.createElement(CardHeader, null, React.createElement(CardTitle, null, "Status")),
        React.createElement(CardContent, null, "Active"),
      ),
    );
    expect(cardHtml).toContain("rounded-2xl");

    const formControlsHtml = renderToStaticMarkup(
      React.createElement(
        "div",
        null,
        React.createElement(Input, { id: "phone", label: "Phone", error: "Required" }),
        React.createElement(
          Select,
          { id: "vehicle", label: "Vehicle", hint: "Pick one" },
          React.createElement("option", { value: "car" }, "Car"),
        ),
        React.createElement(Textarea, { id: "notes", label: "Notes" }),
      ),
    );
    expect(formControlsHtml).toContain("rounded-xl");
    expect(formControlsHtml).toContain("min-h-11");
    expect(formControlsHtml).toContain('role="alert"');
    expect(formControlsHtml).toContain('aria-invalid="true"');

    const errorBannerHtml = renderToStaticMarkup(
      React.createElement(AlertBanner, {
        variant: "error",
        title: "Upload failed",
        description: "Please try again.",
      }),
    );
    expect(errorBannerHtml).toContain('role="alert"');
    expect(errorBannerHtml).toContain("rounded-xl");

    const emptyHtml = renderToStaticMarkup(
      React.createElement(EmptyState, {
        icon: React.createElement("span", null, "icon"),
        title: "No price quote yet",
        description: "Your mechanic will send an itemized price first.",
      }),
    );
    expect(emptyHtml).toContain("rounded-2xl");
    expect(emptyHtml).toContain("No price quote yet");
  });

  it("mounts ToastProvider inside MotionProvider and exposes a safe SSR reduced-motion hook", () => {
    function ReducedMotionProbe() {
      const reduced = usePrefersReducedMotion();
      return React.createElement("span", { "data-reduced": String(reduced) });
    }

    const html = renderToStaticMarkup(
      React.createElement(ToastProvider, null, React.createElement(ReducedMotionProbe)),
    );
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('data-reduced="false"');

    const motionProviderSrc = readFileSync(
      resolve(SRC_ROOT, "components/motion/MotionProvider.tsx"),
      "utf8",
    );
    expect(motionProviderSrc).toContain('<MotionConfig reducedMotion="user">');
    expect(motionProviderSrc).toContain("<ToastProvider>");

    const reducedHookSrc = readFileSync(
      resolve(SRC_ROOT, "components/motion/use-reduced-motion.ts"),
      "utf8",
    );
    expect(reducedHookSrc).toContain("useSyncExternalStore");
    expect(reducedHookSrc).not.toContain("useState");
    expect(reducedHookSrc).not.toContain("useEffect");
  });

  it("keeps RequestTrackerClient free of fabricated live telemetry and DhakaLocationMap ergonomic", () => {
    const trackerSrc = readFileSync(
      resolve(SRC_ROOT, "features/requests/RequestTrackerClient.tsx"),
      "utf8",
    );
    expect(trackerSrc).toContain("/api/v1/requests/${request.id}");
    expect(trackerSrc).toContain("EmptyState");
    expect(trackerSrc).toContain("useToast");
    expect(trackerSrc).not.toMatch(/etaCountdown|simulatedEta|fakeGps|mockLocation/i);

    const mapSrc = readFileSync(
      resolve(SRC_ROOT, "features/sos/DhakaLocationMap.tsx"),
      "utf8",
    );
    expect(mapSrc).toContain("scrollWheelZoom: false");
    expect(mapSrc).toContain("border-radius:9999px");
    expect(mapSrc).toMatch(/(?:h-11|min-h-11)\s+(?:w-11|min-w-11)/);
  });

  it("preserves required brand/visual assets and documents the updated UX in README.md", () => {
    const requiredAssets = [
      "public/images/roadix-mark.png",
      "public/images/hero-dispatch.jpg",
      "public/images/footer-corridor.jpg",
      "public/images/services/svc-battery.jpg",
      "public/images/services/svc-puncture.jpg",
      "public/images/services/svc-engine.jpg",
      "public/images/services/svc-fuel.jpg",
      "public/images/services/svc-towing.jpg",
      "public/images/services/svc-other.jpg",
    ];

    for (const assetPath of requiredAssets) {
      expect(existsSync(resolve(ROOT, assetPath))).toBe(true);
    }

    const readme = readFileSync(resolve(ROOT, "README.md"), "utf8");
    expect(readme).toContain("5-stage animated product explainer");
    expect(readme).toContain("ToastProvider");
    expect(readme).toContain("usePrefersReducedMotion");
    expect(readme).toContain("--radius: 0.75rem");
    expect(readme).not.toContain("--radius: 0px");
    expect(readme).not.toContain("chamfer-sm");
    expect(readme).not.toContain("chamfer-md");
  });
});
