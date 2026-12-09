import type { OrbitTokenOverride, OrbitTokensRaw } from "./schema/types.js";

export function deepMerge<T extends Record<string, unknown>>(
  base: T,
  override: Record<string, unknown> | undefined,
): T {
  if (!override) return base;
  const result = { ...base } as Record<string, unknown>;
  for (const key of Object.keys(override)) {
    const baseVal = base[key];
    const overrideVal = override[key];
    if (
      overrideVal &&
      typeof overrideVal === "object" &&
      !Array.isArray(overrideVal) &&
      baseVal &&
      typeof baseVal === "object" &&
      !Array.isArray(baseVal)
    ) {
      result[key] = deepMerge(
        baseVal as Record<string, unknown>,
        overrideVal as Record<string, unknown>,
      );
    } else if (overrideVal !== undefined) {
      result[key] = overrideVal;
    }
  }
  return result as T;
}

export function mergeTokenOverridesRaw(
  base: OrbitTokensRaw,
  ...overrides: (OrbitTokenOverride | undefined)[]
): OrbitTokensRaw {
  let merged = base;
  for (const override of overrides) {
    if (override) {
      merged = deepMerge(
        merged,
        override as Record<string, unknown>,
      ) as OrbitTokensRaw;
    }
  }

  if (merged.semantic.dark) {
    const { dark: _ignored, ...semantic } = merged.semantic;
    merged = { ...merged, semantic };
  }

  return merged;
}
