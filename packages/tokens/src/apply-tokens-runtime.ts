import {
  mapToCssBlock,
  tokensToCssVars,
  tokensToDarkCssVars,
  tokensToLegacyCssVars,
} from "./css-vars.js";
import { DEFAULT_BRAND_M3_ROLES } from "./default-brand-roles.js";
import { defaultTokensRaw } from "./default-tokens-raw.js";
import {
  CONTRAST_LEVELS,
  DEFAULT_BRAND_FONT,
  DEFAULT_BRAND_SEEDS,
} from "./dtcg/constants.js";
import {
  buildShadcnAliasCssVars,
  m3RolesToCssVars,
  resolveSemanticHexMap,
} from "./dtcg/m3-to-shadcn-aliases.js";
import {
  isBrandOrTenantInput,
  isResolvedBrandTokens,
  resolvedBrandTokensToCss,
} from "./dtcg/runtime-css.js";
import { resolveScaleTokens } from "./dtcg/scale-tokens.js";
import { M3_STATE_LAYER_OPACITIES } from "./dtcg/state-layers.js";
import type {
  ContrastLevel,
  ResolvedBrandTokens,
  ResolvedSchemeTokens,
  TokenColorScheme,
} from "./dtcg/types.js";
import {
  deriveSemanticDark,
  normalizeSemanticColor,
  withInteractionStates,
} from "./hsl-color.js";
import { resolveRecord } from "./ref-resolve.js";
import {
  type ApplyTokensTarget,
  applyRuntimeCss,
  clearAppliedTokens,
  type RuntimeTokenInput,
  schemeTargetEntries,
} from "./runtime-dom.js";
import type { OrbitTokens, OrbitTokensRaw } from "./schema/types.js";

export type { ApplyTokensTarget, RuntimeTokenInput };
export { clearAppliedTokens };

let cachedDefaultBrand: ResolvedBrandTokens | null = null;

function getDefaultResolvedBrand(): ResolvedBrandTokens {
  if (cachedDefaultBrand) return cachedDefaultBrand;

  const config = {
    seed: {
      primary: DEFAULT_BRAND_SEEDS.primary,
      secondary: DEFAULT_BRAND_SEEDS.secondary,
      tertiary: DEFAULT_BRAND_SEEDS.tertiary,
      neutral: DEFAULT_BRAND_SEEDS.neutral,
      error: DEFAULT_BRAND_SEEDS.error,
    },
    font: {
      sans: DEFAULT_BRAND_FONT.sans,
      data: DEFAULT_BRAND_FONT.data,
    },
    shape: "default" as const,
    density: "default" as const,
    motion: "standard" as const,
    contrast: "standard" as const,
  };

  const scale = resolveScaleTokens({
    shape: config.shape,
    density: config.density,
    motion: config.motion,
  });

  const buildSchemes = (
    scheme: TokenColorScheme,
  ): Record<ContrastLevel, ResolvedSchemeTokens> => {
    const record = {} as Record<ContrastLevel, ResolvedSchemeTokens>;
    const shadcnAliasVars = buildShadcnAliasCssVars(scheme);
    for (const contrast of CONTRAST_LEVELS) {
      const m3 = DEFAULT_BRAND_M3_ROLES[scheme][contrast];
      record[contrast] = {
        scheme,
        contrast,
        m3,
        mdSysColorVars: m3RolesToCssVars(m3),
        semanticHex: resolveSemanticHexMap(m3, scale, scheme),
        shadcnAliasVars,
      };
    }
    return record;
  };

  cachedDefaultBrand = {
    version: 2,
    config,
    palettes: {
      primary: {},
      secondary: {},
      tertiary: {},
      neutral: {},
      neutralVariant: {},
      error: {},
    },
    stateLayers: M3_STATE_LAYER_OPACITIES,
    scale,
    schemes: {
      light: buildSchemes("light"),
      dark: buildSchemes("dark"),
    },
  };

  return cachedDefaultBrand;
}

function isPlainEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (
    typeof a !== "object" ||
    typeof b !== "object" ||
    a === null ||
    b === null
  ) {
    return false;
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
      return false;
    }
    for (let i = 0; i < a.length; i += 1) {
      if (!isPlainEqual(a[i], b[i])) return false;
    }
    return true;
  }
  const keysA = Object.keys(a as Record<string, unknown>);
  const keysB = Object.keys(b as Record<string, unknown>);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (
      !Object.hasOwn(b, key) ||
      !isPlainEqual(
        (a as Record<string, unknown>)[key],
        (b as Record<string, unknown>)[key],
      )
    ) {
      return false;
    }
  }
  return true;
}

function resolveV1RuntimeCss(raw: OrbitTokensRaw): {
  css: string;
  darkTargetEntries: Array<[string, string]>;
} {
  if (isPlainEqual(raw, defaultTokensRaw)) {
    const brand = getDefaultResolvedBrand();
    const legacyCss = mapToCssBlock(":root", tokensToLegacyCssVars(raw));
    return {
      css: `${legacyCss}\n${resolvedBrandTokensToCss(brand)}`,
      darkTargetEntries: schemeTargetEntries(
        brand.schemes.dark[brand.config.contrast],
      ),
    };
  }

  let resolvedTokens: OrbitTokens;
  if (raw.semantic.dark) {
    resolvedTokens = raw as OrbitTokens;
  } else {
    const resolvedLightRaw = resolveRecord(raw.semantic.light, raw);
    const resolvedLight: Record<string, string> = {};
    for (const [key, value] of Object.entries(resolvedLightRaw)) {
      resolvedLight[key] = normalizeSemanticColor(value);
    }
    const lightSemantic = withInteractionStates(resolvedLight, "light");
    const darkSemantic = withInteractionStates(
      deriveSemanticDark(lightSemantic),
      "dark",
    );
    resolvedTokens = {
      ...raw,
      semantic: {
        light: lightSemantic,
        dark: darkSemantic,
      },
    };
  }

  const rootVars = tokensToCssVars(resolvedTokens);
  const darkVars = tokensToDarkCssVars(resolvedTokens);
  const css = `${mapToCssBlock(":root", rootVars, { "color-scheme": "light" })}\n\n${mapToCssBlock(".dark", darkVars, { "color-scheme": "dark" })}`;
  return {
    css,
    darkTargetEntries: [...darkVars.entries()],
  };
}

function resolveRuntimePayload(raw: RuntimeTokenInput): {
  css: string;
  darkTargetEntries: Array<[string, string]>;
} {
  if (isResolvedBrandTokens(raw)) {
    return {
      css: resolvedBrandTokensToCss(raw),
      darkTargetEntries: schemeTargetEntries(
        raw.schemes.dark[raw.config.contrast],
      ),
    };
  }
  if (isBrandOrTenantInput(raw)) {
    throw new Error(
      "@manovaspace/tokens/runtime cannot resolve raw BrandTokensInput or TenantSeedInput without the HCT pipeline; pass pre-resolved ResolvedBrandTokens or use @manovaspace/tokens.",
    );
  }
  return resolveV1RuntimeCss(raw);
}

/**
 * Emit unlayered runtime CSS without importing the M3 HCT colour pipeline.
 * Supports pre-resolved `ResolvedBrandTokens`, `defaultTokensRaw`, and v1 overrides.
 */
export function tokensToRuntimeCss(raw: RuntimeTokenInput): string {
  return resolveRuntimePayload(raw).css;
}

/**
 * Apply runtime token CSS to `<style id="orbit-tokens-runtime">` without importing
 * `@material/material-color-utilities`.
 */
export function applyTokens(
  raw: RuntimeTokenInput,
  target?: ApplyTokensTarget,
): void {
  if (typeof document === "undefined") return;
  const { css, darkTargetEntries } = resolveRuntimePayload(raw);
  applyRuntimeCss(css, darkTargetEntries, target);
}
