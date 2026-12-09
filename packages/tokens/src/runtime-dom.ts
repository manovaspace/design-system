import type {
  BrandTokensInput,
  ResolvedBrandTokens,
  ResolvedSchemeTokens,
  TenantSeedInput,
} from "./dtcg/types.js";
import type { OrbitTokensRaw } from "./schema/types.js";

export const RUNTIME_STYLE_ID = "orbit-tokens-runtime";

export type ApplyTokensTarget = HTMLElement | null | undefined;
export type RuntimeTokenInput =
  | OrbitTokensRaw
  | BrandTokensInput
  | TenantSeedInput
  | ResolvedBrandTokens;

export function schemeTargetEntries(
  scheme: ResolvedSchemeTokens,
): Array<[string, string]> {
  return [
    ...Object.entries(scheme.mdSysColorVars),
    ...Object.entries(scheme.shadcnAliasVars),
  ];
}

export function applyRuntimeCss(
  css: string,
  darkTargetEntries: Array<[string, string]>,
  target?: ApplyTokensTarget,
): void {
  if (typeof document === "undefined") return;

  let style = document.getElementById(
    RUNTIME_STYLE_ID,
  ) as HTMLStyleElement | null;

  if (!style) {
    style = document.createElement("style");
    style.id = RUNTIME_STYLE_ID;
    document.body.insertBefore(style, document.body.firstChild);
  }

  style.textContent = css;
  // ponytail: never re-parent the node — SSR / React may own its mount point

  if (target?.classList.contains("dark")) {
    for (const [name, value] of darkTargetEntries) {
      target.style.setProperty(name, value);
    }
  }
}

export function clearAppliedTokens(): void {
  if (typeof document === "undefined") return;
  document.getElementById(RUNTIME_STYLE_ID)?.remove();
}
