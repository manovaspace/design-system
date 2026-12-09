import { CONTRAST_LEVELS } from "./constants.js";
import { DEPRECATED_HOVER_CSS_VARS } from "./m3-to-shadcn-aliases.js";
import { scaleTokensToCssVars } from "./scale-tokens.js";
import { stateLayersToCssVars } from "./state-layers.js";
import type {
  BrandTokensInput,
  ContrastLevel,
  FlattenedHexTokens,
  ResolvedBrandTokens,
  TenantSeedInput,
  TokenColorScheme,
} from "./types.js";

function formatCssBlock(
  selector: string,
  entries: Array<[string, string]>,
): string {
  const lines: string[] = [];
  let inDeprecatedGroup = false;
  for (const [name, value] of entries) {
    const isDeprecated = DEPRECATED_HOVER_CSS_VARS.has(name);
    if (isDeprecated && !inDeprecatedGroup) {
      lines.push(
        "  /* @deprecated Use M3 state layer opacities (--md-sys-state-*-opacity) instead. */",
      );
    }
    inDeprecatedGroup = isDeprecated;
    const single = `  ${name}: ${value};`;
    if (single.length > 80 && value.startsWith("var(") && value.endsWith(")")) {
      const inner = value.slice(4, -1);
      lines.push(`  ${name}: var(\n    ${inner}\n  );`);
    } else {
      lines.push(single);
    }
  }
  return `${selector} {\n${lines.join("\n")}\n}`;
}

/** Build the component-tier CSS variables (`--field-*`, `--button-*`) referencing sys tokens. */
export function buildComponentCssVars(): Record<string, string> {
  return {
    "--field-radius": "var(--rounded-field)",
    "--field-border-width": "var(--border-line-field)",
    "--field-bg": "var(--bg-field)",
    "--field-border": "var(--input)",
    "--field-border-invalid": "var(--destructive)",
    "--field-foreground": "var(--foreground)",
    "--field-shadow": "var(--shadow-field)",
    "--field-height-default": "var(--md-sys-density-control-default)",
    "--field-height-touch": "var(--md-sys-density-control-touch)",
    "--button-radius": "var(--md-sys-shape-button, var(--radius-lg))",
    "--button-shadow": "var(--shadow-control)",
    "--button-shadow-press": "var(--shadow-press)",
    "--button-press-transform": "var(--press)",
    "--button-state-hover-opacity": "var(--md-sys-state-hover-opacity)",
    "--button-state-focus-opacity": "var(--md-sys-state-focus-opacity)",
    "--button-state-pressed-opacity": "var(--md-sys-state-pressed-opacity)",
    "--button-disabled-content-opacity":
      "var(--md-sys-state-disabled-content-opacity)",
    "--button-disabled-container-opacity":
      "var(--md-sys-state-disabled-container-opacity)",
  };
}

/**
 * Emit complete CSS variables (canonical `--md-sys-color-*`, state layers,
 * scale tokens, component tokens, shadcn/kit aliases, and contrast contexts).
 */
export function resolvedBrandTokensToCss(
  resolved: ResolvedBrandTokens,
  options?: { layer?: string },
): string {
  const defaultContrast = resolved.config.contrast;
  const lightDefault = resolved.schemes.light[defaultContrast];
  const darkDefault = resolved.schemes.dark[defaultContrast];

  const rootEntries: Array<[string, string]> = [
    ["color-scheme", "light"],
    ["--font-sans", resolved.config.font.sans],
    ["--font-data", resolved.config.font.data],
    ["--font-numeric", resolved.config.font.data],
    ...Object.entries(scaleTokensToCssVars(resolved.scale)),
    ...Object.entries(stateLayersToCssVars(resolved.stateLayers)),
    ...Object.entries(lightDefault.mdSysColorVars),
    ...Object.entries(lightDefault.shadcnAliasVars),
    ...Object.entries(buildComponentCssVars()),
  ];

  const darkEntries: Array<[string, string]> = [
    ["color-scheme", "dark"],
    ...Object.entries(darkDefault.mdSysColorVars),
    ...Object.entries(darkDefault.shadcnAliasVars),
  ];

  const blocks = [
    formatCssBlock(":root", rootEntries),
    formatCssBlock(".dark", darkEntries),
  ];

  for (const contrast of CONTRAST_LEVELS) {
    if (contrast === "standard") continue;
    blocks.push(
      formatCssBlock(
        `[data-contrast="${contrast}"]`,
        Object.entries(resolved.schemes.light[contrast].mdSysColorVars),
      ),
    );
    blocks.push(
      formatCssBlock(
        `.dark[data-contrast="${contrast}"]`,
        Object.entries(resolved.schemes.dark[contrast].mdSysColorVars),
      ),
    );
  }

  const css = `${blocks.join("\n\n")}\n`;
  if (options?.layer) {
    const indented = css
      .trimEnd()
      .split("\n")
      .map((line) => (line ? `  ${line}` : ""))
      .join("\n");
    return `@layer ${options.layer} {\n${indented}\n}\n`;
  }
  return css;
}

/**
 * Export flattened `#rrggbb` hex tokens (no CSS `var(...)`) for email templates and PDFs.
 */
export function toFlattenedHexTokens(
  resolved: ResolvedBrandTokens,
  options?: { scheme?: TokenColorScheme; contrast?: ContrastLevel },
): FlattenedHexTokens {
  const scheme = options?.scheme ?? "light";
  const contrast = options?.contrast ?? resolved.config.contrast;
  const schemeTokens = resolved.schemes[scheme][contrast];

  const colors: Record<string, string> = {};
  for (const [varName, hex] of Object.entries(schemeTokens.mdSysColorVars)) {
    colors[varName.replace(/^--/, "")] = hex;
  }
  for (const [key, value] of Object.entries(schemeTokens.semanticHex)) {
    if (value.startsWith("#")) {
      colors[key] = value;
    }
  }

  return {
    scheme,
    contrast,
    colors,
    typography: {
      fontSans: resolved.config.font.sans,
      fontData: resolved.config.font.data,
    },
    radii: resolved.scale.radii,
  };
}

export function isResolvedBrandTokens(
  value: unknown,
): value is ResolvedBrandTokens {
  return (
    typeof value === "object" &&
    value !== null &&
    "version" in value &&
    (value as { version?: unknown }).version === 2 &&
    "schemes" in value
  );
}

export function isBrandOrTenantInput(
  value: unknown,
): value is BrandTokensInput | TenantSeedInput {
  return (
    typeof value === "object" &&
    value !== null &&
    "seed" in value &&
    typeof (value as { seed?: unknown }).seed === "object" &&
    (value as { seed?: unknown }).seed !== null &&
    !("semantic" in value)
  );
}
