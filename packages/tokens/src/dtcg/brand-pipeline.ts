import { parseBrandTokens, parseTenantSeed } from "./brand-schema.js";
import { CONTRAST_LEVELS, DEFAULT_BRAND_SEEDS } from "./constants.js";
import { buildBrandPalettes, tonalPaletteToRecord } from "./hct-palette.js";
import { deriveM3SchemeRoles } from "./m3-roles.js";
import {
  buildShadcnAliasCssVars,
  m3RolesToCssVars,
  resolveSemanticHexMap,
} from "./m3-to-shadcn-aliases.js";
import {
  buildComponentCssVars,
  isBrandOrTenantInput,
  isResolvedBrandTokens,
  resolvedBrandTokensToCss,
  toFlattenedHexTokens,
} from "./runtime-css.js";
import { resolveScaleTokens } from "./scale-tokens.js";
import { M3_STATE_LAYER_OPACITIES } from "./state-layers.js";
import type {
  BrandTokensConfig,
  BrandTokensInput,
  ContrastLevel,
  ResolvedBrandTokens,
  ResolvedSchemeTokens,
  ResolvedTenantBranding,
  TenantSeedInput,
  TokenColorScheme,
} from "./types.js";
import { verifyResolvedSchemeContrast } from "./wcag.js";

function resolveOneScheme(
  palettes: ReturnType<typeof buildBrandPalettes>,
  scale: ReturnType<typeof resolveScaleTokens>,
  scheme: TokenColorScheme,
  contrast: ContrastLevel,
): ResolvedSchemeTokens {
  const m3 = deriveM3SchemeRoles(palettes, {
    isDark: scheme === "dark",
    contrast,
  });
  const mdSysColorVars = m3RolesToCssVars(m3);
  const semanticHex = resolveSemanticHexMap(m3, scale, scheme);
  const shadcnAliasVars = buildShadcnAliasCssVars(scheme);

  verifyResolvedSchemeContrast(m3, semanticHex, { scheme, contrast });

  return {
    scheme,
    contrast,
    m3,
    mdSysColorVars,
    semanticHex,
    shadcnAliasVars,
  };
}

/**
 * Run the full M3 HCT DTCG pipeline for a `brand.tokens.json` payload:
 * 1. Validate schema (reject unknown keys)
 * 2. Build HCT tonal palettes via `@material/material-color-utilities`
 * 3. Derive M3 roles across light/dark x standard/medium/high
 * 4. Verify WCAG contrast (4.5:1 text / 3:1 UI; throw `TokenContrastError` on failure)
 * 5. Emit state layers, scale tokens, canonical `--md-sys-color-*`, and shadcn aliases
 */
export function resolveBrandTokens(
  input: BrandTokensInput | unknown,
): ResolvedBrandTokens {
  const config = parseBrandTokens(input);
  return resolveBrandTokensFromConfig(config);
}

const MEMO_MAX_ENTRIES = 64;

/**
 * Bounded memo for pipeline results. Keys are `JSON.stringify` of the normalized
 * input (already validated, so key order is fixed). Eviction drops the oldest
 * inserted entry. Cached results are shared: callers must treat them as immutable.
 */
const resolvedMemo = new Map<string, unknown>();

function memoGet<T>(key: string): T | undefined {
  return resolvedMemo.get(key) as T | undefined;
}

function memoSet<T>(key: string, value: T): T {
  if (resolvedMemo.size >= MEMO_MAX_ENTRIES) {
    const oldest = resolvedMemo.keys().next();
    if (!oldest.done) resolvedMemo.delete(oldest.value);
  }
  resolvedMemo.set(key, value);
  return value;
}

/** Test helper: drop all memoized pipeline results. */
export function clearBrandPipelineMemo(): void {
  resolvedMemo.clear();
}

export function resolveBrandTokensFromConfig(
  config: BrandTokensConfig,
): ResolvedBrandTokens {
  const key = `brand:${JSON.stringify(config)}`;
  const hit = memoGet<ResolvedBrandTokens>(key);
  if (hit) return hit;
  return memoSet(key, computeBrandTokens(config));
}

function computeBrandTokens(config: BrandTokensConfig): ResolvedBrandTokens {
  const palettes = buildBrandPalettes(config.seed);
  const scale = resolveScaleTokens({
    shape: config.shape,
    density: config.density,
    motion: config.motion,
  });

  const light = {} as Record<ContrastLevel, ResolvedSchemeTokens>;
  const dark = {} as Record<ContrastLevel, ResolvedSchemeTokens>;

  for (const contrast of CONTRAST_LEVELS) {
    light[contrast] = resolveOneScheme(palettes, scale, "light", contrast);
    dark[contrast] = resolveOneScheme(palettes, scale, "dark", contrast);
  }

  return {
    version: 2,
    config,
    palettes: {
      primary: tonalPaletteToRecord(palettes.primary),
      secondary: tonalPaletteToRecord(palettes.secondary),
      tertiary: tonalPaletteToRecord(palettes.tertiary),
      neutral: tonalPaletteToRecord(palettes.neutral),
      neutralVariant: tonalPaletteToRecord(palettes.neutralVariant),
      error: tonalPaletteToRecord(palettes.error),
    },
    stateLayers: M3_STATE_LAYER_OPACITIES,
    scale,
    schemes: {
      light,
      dark,
    },
  };
}

/**
 * Validate white-label tenant customization (`seed.primary` + optional `logo`)
 * and resolve its M3 HCT token set + WCAG contrast verification.
 */
export function resolveTenantBranding(
  input: TenantSeedInput | unknown,
  base?: BrandTokensInput | BrandTokensConfig,
): ResolvedTenantBranding {
  const tenant = parseTenantSeed(input);
  const baseConfig: BrandTokensConfig = base
    ? "font" in base &&
      typeof base.font?.sans === "string" &&
      typeof base.shape === "string" &&
      typeof base.density === "string" &&
      typeof base.motion === "string" &&
      typeof base.contrast === "string"
      ? (base as BrandTokensConfig)
      : parseBrandTokens(base)
    : {
        seed: { primary: DEFAULT_BRAND_SEEDS.primary },
        font: {
          sans: "Estedad, Fredoka, Inter, Arial, sans-serif",
          data: "Vazirmatn, Estedad, Arial, sans-serif",
        },
        shape: "default",
        density: "default",
        motion: "standard",
        contrast: "standard",
      };

  const mergedConfig: BrandTokensConfig = {
    seed: { primary: tenant.seed.primary },
    font: baseConfig.font,
    shape: baseConfig.shape,
    density: baseConfig.density,
    motion: baseConfig.motion,
    contrast: baseConfig.contrast,
  };

  const key = `tenant:${JSON.stringify({ tenant, config: mergedConfig })}`;
  const hit = memoGet<ResolvedTenantBranding>(key);
  if (hit) return hit;
  return memoSet(key, {
    tenant,
    resolved: resolveBrandTokensFromConfig(mergedConfig),
  });
}

export {
  buildComponentCssVars,
  isBrandOrTenantInput,
  isResolvedBrandTokens,
  resolvedBrandTokensToCss,
  toFlattenedHexTokens,
};
