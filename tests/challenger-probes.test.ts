import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import postcss from "postcss";
import tailwindcssPostcss from "@tailwindcss/postcss";
import { describe, expect, it } from "vitest";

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

describe("Gate 2 challenger empirical probes", () => {
  it("compiles every custom color and shadow utility class used in src/ via Tailwind v4 @theme inline", async () => {
    const cssPath = resolve(SRC_ROOT, "app/globals.css");
    const css = readFileSync(cssPath, "utf8");
    const plugin = tailwindcssPostcss({ base: ROOT }) as unknown as postcss.AcceptedPlugin;
    const compiled = await postcss([plugin]).process(
      css,
      { from: cssPath },
    );
    const outputCss = compiled.css;

    const files = collectSourceFiles(SRC_ROOT).filter((f) =>
      /\.(ts|tsx)$/.test(f),
    );
    const usedUtilities = new Map<string, string[]>();
    const utilityPattern =
      /\b(?:bg|text|border|ring|shadow|animate)-(?:soft-[a-z0-9-]+|red-cta|surface-[a-z0-9-]+|status-[a-z0-9-]+|roadix-[a-z0-9-]+|pulse-ring|corridor-sweep|beacon|route-enter|reticle|blueprint-grid)\b/g;

    for (const filePath of files) {
      const content = readFileSync(filePath, "utf8");
      const matches = content.match(utilityPattern);
      if (!matches) continue;
      for (const token of matches) {
        if (
          token === "roadix-mark" ||
          token === "roadix-map-pin" ||
          token === "roadix-web" ||
          token.startsWith("roadix-toast-")
        ) {
          continue;
        }
        const rel = relative(ROOT, filePath);
        const list = usedUtilities.get(token) ?? [];
        if (!list.includes(rel)) list.push(rel);
        usedUtilities.set(token, list);
      }
    }

    const missingUtilities: string[] = [];
    for (const [token, locations] of usedUtilities.entries()) {
      const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const selectorRegex = new RegExp(
        `(?:\\.|\\\\:)${escaped}(?=[\\s,{:\\/\\\\])`,
      );
      if (!selectorRegex.test(outputCss)) {
        missingUtilities.push(`${token} (used in ${locations.join(", ")})`);
      }
    }

    expect(missingUtilities).toEqual([]);
  });

  it("contains zero rounded-none classes or L-bracket corner overlay patterns in src/", () => {
    const files = collectSourceFiles(SRC_ROOT);
    const roundedNoneHits: string[] = [];
    const lBracketHits: string[] = [];

    for (const filePath of files) {
      const lines = readFileSync(filePath, "utf8").split(/\r?\n/);
      lines.forEach((line, idx) => {
        const rel = `${relative(ROOT, filePath)}:${idx + 1}`;
        if (/\brounded-none\b/.test(line)) {
          roundedNoneHits.push(rel);
        }
        if (
          /(border-t-\d.*border-[lr]-\d|border-b-\d.*border-[lr]-\d|border-[lr]-\d.*border-[tb]-\d)/.test(
            line,
          )
        ) {
          lBracketHits.push(rel);
        }
      });
    }

    expect(roundedNoneHits).toEqual([]);
    expect(lBracketHits).toEqual([]);
  });

  it("never wraps public/images/roadix-mark.png in a bg-white container", () => {
    const files = collectSourceFiles(SRC_ROOT).filter((f) =>
      /\.(ts|tsx)$/.test(f),
    );
    const violations: string[] = [];

    for (const filePath of files) {
      const lines = readFileSync(filePath, "utf8").split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (!line.includes("roadix-mark.png")) return;
        const context = lines
          .slice(Math.max(0, idx - 6), Math.min(lines.length, idx + 4))
          .join("\n");
        if (/\bbg-white\b/.test(context)) {
          violations.push(`${relative(ROOT, filePath)}:${idx + 1}`);
        }
      });
    }

    expect(violations).toEqual([]);
  });

  it("keeps circular pin marker styling in DhakaLocationMap and overflow-clip on landing <main>", () => {
    const mapSource = readFileSync(
      resolve(SRC_ROOT, "features/sos/DhakaLocationMap.tsx"),
      "utf8",
    );
    expect(mapSource).toContain("border-radius:9999px");

    const homePageSource = readFileSync(resolve(SRC_ROOT, "app/page.tsx"), "utf8");
    expect(homePageSource).toContain("overflow-clip");
    expect(homePageSource).not.toMatch(/<main[^>]*overflow-hidden/);
  });
});
