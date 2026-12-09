import { resolveBrandTokens } from "@manovaspace/tokens";
import {
  clearAppliedTokens,
  defaultTokensRaw,
} from "@manovaspace/tokens/runtime";
import { act, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let mockResolvedTheme = "light";

vi.mock("next-themes", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next-themes")>();
  return {
    ...actual,
    useTheme: () => ({
      resolvedTheme: mockResolvedTheme,
      theme: mockResolvedTheme,
      setTheme: (next: string) => {
        mockResolvedTheme = next;
      },
      themes: ["light", "dark"],
    }),
  };
});

import { ThemeColorSync } from "./theme-color-sync.js";
import { TokenProvider } from "./token-provider.js";

function getThemeColorMeta(): string | null {
  return (
    document
      .querySelector('meta[name="theme-color"]')
      ?.getAttribute("content") ?? null
  );
}

describe("TokenProvider + ThemeColorSync (HCT-free runtime)", () => {
  beforeEach(() => {
    mockResolvedTheme = "light";
    clearAppliedTokens();
    document.head.innerHTML = "";
    document.documentElement.className = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 404 })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    clearAppliedTokens();
    document.head.innerHTML = "";
    document.documentElement.className = "";
  });

  it("applies pre-resolved ResolvedBrandTokens and syncs theme-color for light and dark", async () => {
    const resolved = resolveBrandTokens({ seed: { primary: "#b82132" } });

    const { rerender } = render(
      <TokenProvider brandTokens={resolved}>
        <ThemeColorSync />
      </TokenProvider>,
    );

    const style = document.getElementById("orbit-tokens-runtime");
    expect(style?.textContent).toContain(
      `--md-sys-color-primary: ${resolved.schemes.light.standard.m3.primary};`,
    );
    expect(getThemeColorMeta()).toBe(
      resolved.schemes.light.standard.m3.primary,
    );

    mockResolvedTheme = "dark";
    rerender(
      <TokenProvider brandTokens={resolved}>
        <ThemeColorSync />
      </TokenProvider>,
    );

    expect(getThemeColorMeta()).toBe(resolved.schemes.dark.standard.m3.primary);
  });

  it("keeps pre-resolved brandTokens when overridePath serves matching raw brand.tokens.json", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const rawConfig = {
      seed: { primary: "#2563eb" },
      shape: "round" as const,
    };
    const resolved = resolveBrandTokens(rawConfig);

    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify(rawConfig), {
            status: 200,
            headers: { "content-type": "application/json" },
          }),
      ),
    );

    render(
      <TokenProvider brandTokens={resolved} overridePath="/brand.tokens.json">
        <ThemeColorSync />
      </TokenProvider>,
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith("/brand.tokens.json", {
        cache: "no-store",
      });
    });

    expect(warnSpy).not.toHaveBeenCalled();
    expect(getThemeColorMeta()).toBe(
      resolved.schemes.light.standard.m3.primary,
    );
    warnSpy.mockRestore();
  });

  it("reads computed CSS variables in ThemeColorSync for v1 tokens in light and dark", async () => {
    const { rerender } = render(
      <TokenProvider tokens={{ semantic: { light: { primary: "#0d9488" } } }}>
        <ThemeColorSync />
      </TokenProvider>,
    );

    await waitFor(() => {
      expect(getThemeColorMeta()).toMatch(/^hsl\(174\.7 /);
    });
    const lightPrimary = getThemeColorMeta();

    document.documentElement.classList.add("dark");
    mockResolvedTheme = "dark";
    rerender(
      <TokenProvider tokens={{ semantic: { light: { primary: "#0d9488" } } }}>
        <ThemeColorSync />
      </TokenProvider>,
    );

    await waitFor(() => {
      expect(getThemeColorMeta()).toBe(lightPrimary);
    });
  });

  it("preserves SSR #orbit-tokens-runtime when initialTokens is unchanged", async () => {
    const ssrStyle = document.createElement("style");
    ssrStyle.id = "orbit-tokens-runtime";
    ssrStyle.textContent = ":root { --primary: #112233; }";
    document.body.prepend(ssrStyle);

    const customInitial = {
      ...defaultTokensRaw,
      semantic: {
        ...defaultTokensRaw.semantic,
        light: {
          ...defaultTokensRaw.semantic.light,
          primary: "#112233",
        },
      },
    };

    render(
      <TokenProvider initialTokens={customInitial}>
        <ThemeColorSync />
      </TokenProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(document.getElementById("orbit-tokens-runtime")?.textContent).toBe(
      ":root { --primary: #112233; }",
    );
    expect(getThemeColorMeta()).toBe("#112233");
  });
});
