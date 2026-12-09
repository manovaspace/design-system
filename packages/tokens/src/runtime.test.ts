import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { tokensToRuntimeCss as fullTokensToRuntimeCss } from "./apply-tokens.js";
import { resolveBrandTokens } from "./dtcg/brand-pipeline.js";
import * as runtime from "./runtime.js";

const srcDir = dirname(fileURLToPath(import.meta.url));
const pkgDir = resolve(srcDir, "..");

function collectRelativeImports(entryFile: string): string[] {
  const visited = new Set<string>();
  const queue = [entryFile];
  const importRegex =
    /(?:import|export)\s+[^'"]*?\s+from\s+["'](\.[^"']+)["']/g;

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current || visited.has(current)) continue;
    visited.add(current);

    const source = readFileSync(current, "utf8");
    for (const match of source.matchAll(importRegex)) {
      const spec = match[1];
      if (!spec) continue;
      const target = resolve(dirname(current), spec.replace(/\.js$/, ".ts"));
      if (existsSync(target) && !visited.has(target)) {
        queue.push(target);
      }
    }
  }

  return [...visited];
}

describe("@manovaspace/tokens/runtime", () => {
  it("matches full tokensToRuntimeCss output for defaultTokensRaw", () => {
    expect(runtime.tokensToRuntimeCss(runtime.defaultTokensRaw)).toBe(
      fullTokensToRuntimeCss(runtime.defaultTokensRaw),
    );
  });

  it("matches full tokensToRuntimeCss output for RSC-cloned defaultTokensRaw", () => {
    const cloned = structuredClone(runtime.defaultTokensRaw);
    expect(runtime.tokensToRuntimeCss(cloned)).toBe(
      fullTokensToRuntimeCss(runtime.defaultTokensRaw),
    );
  });

  it("matches full tokensToRuntimeCss output for pre-resolved ResolvedBrandTokens", () => {
    const resolved = resolveBrandTokens({
      seed: { primary: "#b82132" },
      shape: "round",
      contrast: "medium",
    });
    expect(runtime.tokensToRuntimeCss(resolved)).toBe(
      fullTokensToRuntimeCss(resolved),
    );
  });

  it("resolves custom v1 overrides with light and dark blocks without HCT", () => {
    const merged = runtime.mergeTokenOverridesRaw(runtime.defaultTokensRaw, {
      color: { action: { 500: "#0d9488" } },
      semantic: { light: { background: "#f8fafc" } },
    });
    const css = runtime.tokensToRuntimeCss(merged);
    expect(css).toContain(":root {");
    expect(css).toContain(".dark {");
    expect(css).toContain("--mnv-action-500: #0d9488;");
    expect(css).toContain("--primary: hsl(174.7");
    expect(css).toContain("--primary-hover:");
    expect(css).not.toContain("@layer");
  });

  it("throws an actionable error when given unresolved BrandTokensInput or TenantSeedInput", () => {
    expect(() =>
      runtime.tokensToRuntimeCss({ seed: { primary: "#2563eb" } }),
    ).toThrow(/HCT pipeline/);
    expect(() =>
      runtime.tokensToRuntimeCss({
        seed: { primary: "#b82132" },
        logo: "https://cdn.example.com/logo.svg",
      }),
    ).toThrow(/HCT pipeline/);
  });

  it("has zero transitive imports of @material/material-color-utilities, brand-pipeline, or default.json", () => {
    const files = collectRelativeImports(join(srcDir, "runtime.ts"));
    expect(files.length).toBeGreaterThan(5);

    const anyImportRegex =
      /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']/g;
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      for (const match of source.matchAll(anyImportRegex)) {
        const spec = match[1] ?? "";
        expect(spec, `${file} -> ${spec}`).not.toContain(
          "@material/material-color-utilities",
        );
        expect(spec, `${file} -> ${spec}`).not.toContain("brand-pipeline");
        expect(spec, `${file} -> ${spec}`).not.toContain("hct-palette");
        expect(spec, `${file} -> ${spec}`).not.toContain("m3-roles");
        expect(spec, `${file} -> ${spec}`).not.toContain("default.json");
      }
    }

    const builtRuntime = join(pkgDir, "dist", "runtime.js");
    if (existsSync(builtRuntime)) {
      const builtSource = readFileSync(builtRuntime, "utf8");
      expect(builtSource).not.toContain("@material/material-color-utilities");
      expect(builtSource).not.toContain("SchemeTonalSpot");
      expect(builtSource).not.toContain("MaterialDynamicColors");
    }
  });
});
