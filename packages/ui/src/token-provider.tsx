"use client";

import {
  applyTokens,
  type BrandTokensConfig,
  type BrandTokensInput,
  defaultTokensRaw,
  isBrandOrTenantInput,
  isResolvedBrandTokens,
  mergeTokenOverridesRaw,
  type OrbitTokenOverride,
  type OrbitTokensRaw,
  parseBrandTokens,
  parseTokenOverridePayload,
  type ResolvedBrandTokens,
  type TenantSeedInput,
} from "@manovaspace/tokens/runtime";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const RUNTIME_STYLE_ID = "orbit-tokens-runtime";
let warnedUnresolvedBrand = false;

function warnUnresolvedClientInput(): void {
  if (
    warnedUnresolvedBrand ||
    (typeof process !== "undefined" && process.env?.NODE_ENV === "production")
  ) {
    return;
  }
  warnedUnresolvedBrand = true;
  console.warn(
    "[@manovaspace/ui] TokenProvider received an unresolved brandTokens or tenantSeed input on the client. Pre-resolve it on the server via resolveInitialBrandTokens() (@manovaspace/ui/server) or resolveBrandTokens()/resolveTenantBranding() (@manovaspace/tokens) to keep the HCT pipeline out of client bundles.",
  );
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

function tryParseBrandConfig(raw: unknown): BrandTokensConfig | null {
  try {
    return parseBrandTokens(raw);
  } catch {
    return null;
  }
}

export type TokenProviderProps = {
  children: React.ReactNode;
  /** Merged tokens from SSR; avoids flash before client fetch */
  initialTokens?: OrbitTokensRaw;
  /** Static override merged on top of defaults */
  tokens?: OrbitTokenOverride;
  /** Pre-resolved v2 tokens (`ResolvedBrandTokens`) for HCT-free client rendering */
  brandTokens?: BrandTokensInput | ResolvedBrandTokens;
  /** White-label tenant seed (`seed.primary` + optional `logo`); pre-resolve via `@manovaspace/ui/server` */
  tenantSeed?: TenantSeedInput;
  /** Fetch remote theme JSON (client branding) */
  remoteUrl?: string;
  /** Path to local override file served from public/ */
  overridePath?: string;
};

export type TokenContextValue = {
  tokens: OrbitTokensRaw;
  brand: ResolvedBrandTokens | null;
  reload: () => Promise<void>;
  /** Dev preview layer; when set, overrides `tokens` for runtime CSS only */
  setPreviewTokens: (tokens: OrbitTokensRaw | null) => void;
};

const TokenContext = createContext<TokenContextValue | null>(null);

async function fetchPayload(path: string): Promise<unknown> {
  try {
    const response = await fetch(path, { cache: "no-store" });
    if (!response.ok) return undefined;
    return await response.json();
  } catch {
    return undefined;
  }
}

/** Merge fetched overrides onto SSR/base tokens (exported for tests). */
export function mergeLoadedTokens(
  base: OrbitTokensRaw,
  local: OrbitTokenOverride | undefined,
  remote: OrbitTokenOverride | undefined,
  staticOverride: OrbitTokenOverride | undefined,
): OrbitTokensRaw {
  return mergeTokenOverridesRaw(base, local, remote, staticOverride);
}

function pickInitialBrand(
  brandInput: BrandTokensInput | ResolvedBrandTokens | undefined,
  tenantInput: TenantSeedInput | undefined,
): ResolvedBrandTokens | null {
  if (!tenantInput && isResolvedBrandTokens(brandInput)) {
    return brandInput;
  }
  return null;
}

export function TokenProvider({
  children,
  initialTokens,
  tokens: staticOverride,
  brandTokens,
  tenantSeed,
  remoteUrl,
  overridePath = "/theme.override.json",
}: TokenProviderProps) {
  const [merged, setMerged] = useState<OrbitTokensRaw>(
    initialTokens ?? defaultTokensRaw,
  );
  const [resolvedBrand, setResolvedBrand] =
    useState<ResolvedBrandTokens | null>(() =>
      pickInitialBrand(brandTokens, tenantSeed),
    );
  const [previewTokens, setPreviewTokens] = useState<OrbitTokensRaw | null>(
    null,
  );
  const [unresolvedOverride, setUnresolvedOverride] = useState(false);
  const hasAppliedRef = useRef(false);

  const load = useCallback(async () => {
    const [remoteRaw, localRaw] = await Promise.all([
      remoteUrl ? fetchPayload(remoteUrl) : undefined,
      fetchPayload(overridePath),
    ]);

    let nextBrand: ResolvedBrandTokens | null = null;
    let nextUnresolved = false;

    if (isResolvedBrandTokens(remoteRaw)) {
      nextBrand = remoteRaw;
    } else if (
      isResolvedBrandTokens(localRaw) &&
      !isBrandOrTenantInput(remoteRaw)
    ) {
      nextBrand = localRaw;
    } else if (
      isResolvedBrandTokens(brandTokens) &&
      !tenantSeed &&
      !isBrandOrTenantInput(remoteRaw)
    ) {
      nextBrand = brandTokens;
      if (isBrandOrTenantInput(localRaw)) {
        const parsedLocal = tryParseBrandConfig(localRaw);
        if (!parsedLocal || !isPlainEqual(parsedLocal, brandTokens.config)) {
          nextUnresolved = true;
        }
      }
    } else if (
      tenantSeed ||
      brandTokens ||
      isBrandOrTenantInput(localRaw) ||
      isBrandOrTenantInput(remoteRaw)
    ) {
      nextUnresolved = true;
    }

    if (nextUnresolved) {
      warnUnresolvedClientInput();
    }
    setUnresolvedOverride(nextUnresolved);
    setResolvedBrand(nextBrand);

    const local =
      isResolvedBrandTokens(localRaw) || isBrandOrTenantInput(localRaw)
        ? undefined
        : parseTokenOverridePayload(localRaw);
    const remote =
      isResolvedBrandTokens(remoteRaw) || isBrandOrTenantInput(remoteRaw)
        ? undefined
        : parseTokenOverridePayload(remoteRaw);

    const base = initialTokens ?? defaultTokensRaw;
    const nextMerged = mergeLoadedTokens(base, local, remote, staticOverride);
    setMerged((prev) => (isPlainEqual(prev, nextMerged) ? prev : nextMerged));
  }, [
    brandTokens,
    initialTokens,
    overridePath,
    remoteUrl,
    staticOverride,
    tenantSeed,
  ]);

  useEffect(() => {
    if (
      tenantSeed ||
      (brandTokens !== undefined && !isResolvedBrandTokens(brandTokens))
    ) {
      warnUnresolvedClientInput();
    }
  }, [brandTokens, tenantSeed]);

  useEffect(() => {
    void load();
  }, [load]);

  const runtimeTokens = previewTokens ?? resolvedBrand ?? merged;
  const hasUnresolvedBrandInput =
    !previewTokens &&
    !resolvedBrand &&
    (unresolvedOverride ||
      Boolean(tenantSeed) ||
      (brandTokens !== undefined && !isResolvedBrandTokens(brandTokens)));

  useEffect(() => {
    const hasSsrStyle =
      typeof document !== "undefined" &&
      document.getElementById(RUNTIME_STYLE_ID) !== null;

    if (
      !hasAppliedRef.current &&
      hasSsrStyle &&
      !previewTokens &&
      (hasUnresolvedBrandInput ||
        (!resolvedBrand &&
          initialTokens !== undefined &&
          isPlainEqual(merged, initialTokens)))
    ) {
      return;
    }

    hasAppliedRef.current = true;
    applyTokens(runtimeTokens);
  }, [
    hasUnresolvedBrandInput,
    initialTokens,
    merged,
    previewTokens,
    resolvedBrand,
    runtimeTokens,
  ]);

  const value = useMemo(
    () => ({
      tokens: merged,
      brand: resolvedBrand,
      reload: load,
      setPreviewTokens,
    }),
    [merged, resolvedBrand, load],
  );

  return (
    <TokenContext.Provider value={value}>{children}</TokenContext.Provider>
  );
}

export function useTokens(): TokenContextValue {
  const value = useContext(TokenContext);
  if (!value) {
    throw new Error("useTokens must be used within TokenProvider");
  }
  return value;
}

export function useTokenContextOptional(): TokenContextValue | null {
  return useContext(TokenContext);
}
