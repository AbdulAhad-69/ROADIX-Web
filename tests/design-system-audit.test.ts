import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const SRC_ROOT = resolve(process.cwd(), "src");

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

const FORBIDDEN_DESIGN_SUBSTRINGS = [
  "chamfer-sm",
  "chamfer-md",
  "--radius: 0px",
  "PixelChevron",
] as const;

describe("Design system & architecture guardrails", () => {
  it("contains zero sharp chamfer, 0px radius, or PixelChevron artifacts anywhere in src/", () => {
    const files = collectSourceFiles(SRC_ROOT);
    const violations: string[] = [];

    for (const filePath of files) {
      const content = readFileSync(filePath, "utf8");
      for (const token of FORBIDDEN_DESIGN_SUBSTRINGS) {
        if (content.includes(token)) {
          violations.push(`${relative(process.cwd(), filePath)} contains "${token}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("restores the Dhaka BST clock in CommandRail and mounts ScrollReveal with amount: 'some'", () => {
    const railSrc = readFileSync(
      resolve(SRC_ROOT, "features/home/CommandRail.tsx"),
      "utf8",
    );
    expect(railSrc).toContain("Asia/Dhaka");
    expect(railSrc).toContain("Dhaka · BST");
    expect(railSrc).toContain("RoadixBrand");

    const revealSrc = readFileSync(
      resolve(SRC_ROOT, "components/motion/Reveal.tsx"),
      "utf8",
    );
    expect(revealSrc).toContain('amount: "some"');
  });

  it("keeps /motorist redirecting to /sos (Step 8 untouched)", () => {
    const motoristPage = readFileSync(
      resolve(SRC_ROOT, "app/(dashboard)/motorist/page.tsx"),
      "utf8",
    );
    expect(motoristPage).toMatch(/redirect\(\s*["']\/sos["']\s*\)/);
  });

  it("prevents any 'use client' module from importing '@/server/'", () => {
    const files = collectSourceFiles(SRC_ROOT).filter((f) => /\.(ts|tsx)$/.test(f));
    const violations: string[] = [];

    for (const filePath of files) {
      const content = readFileSync(filePath, "utf8");
      const trimmedStart = content.trimStart();
      const isClient =
        trimmedStart.startsWith('"use client"') ||
        trimmedStart.startsWith("'use client'");
      if (!isClient) continue;

      if (/from\s+["']@\/server\//.test(content) || /import\s*\(\s*["']@\/server\//.test(content)) {
        violations.push(relative(process.cwd(), filePath));
      }
    }

    expect(violations).toEqual([]);
  });
});
