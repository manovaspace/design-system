"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

import { useTokens } from "./token-provider.js";

const DEFAULT_THEME_COLOR_FALLBACK = "hsl(220 84% 53%)";
const RUNTIME_STYLE_ID = "orbit-tokens-runtime";

function setThemeColorMeta(content: string): void {
  let meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", "theme-color");
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", content);
}

function readCssVar(styles: CSSStyleDeclaration, name: string): string {
  let current = styles.getPropertyValue(name).trim();
  let depth = 0;
  while (current.startsWith("var(") && depth < 4) {
    const match = current.match(/^var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)$/);
    if (!match?.[1]) break;
    const next = styles.getPropertyValue(match[1]).trim();
    if (next) {
      current = next;
    } else if (match[2]) {
      current = match[2].trim();
    } else {
      break;
    }
    depth += 1;
  }
  return current;
}

function readPrimaryColorFromDom(): string {
  const styles = getComputedStyle(document.documentElement);
  return (
    readCssVar(styles, "--primary") ||
    readCssVar(styles, "--md-sys-color-primary") ||
    DEFAULT_THEME_COLOR_FALLBACK
  );
}

export function ThemeColorSync() {
  const { resolvedTheme } = useTheme();
  const { brand } = useTokens();

  useEffect(() => {
    if (!resolvedTheme) return;

    const scheme = resolvedTheme === "dark" ? "dark" : "light";
    if (brand) {
      const color = brand.schemes[scheme][brand.config.contrast].m3.primary;
      setThemeColorMeta(color);
      return;
    }

    let observedStyle: HTMLElement | null = null;
    const sync = () => {
      setThemeColorMeta(readPrimaryColorFromDom());
    };

    let observer: MutationObserver | null = null;
    const attachRuntimeStyle = () => {
      const runtimeStyle = document.getElementById(RUNTIME_STYLE_ID);
      if (runtimeStyle && runtimeStyle !== observedStyle) {
        observedStyle = runtimeStyle;
        observer?.observe(runtimeStyle, {
          childList: true,
          characterData: true,
          subtree: true,
        });
      }
    };

    if (typeof MutationObserver !== "undefined") {
      observer = new MutationObserver(() => {
        attachRuntimeStyle();
        sync();
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "style", "data-contrast"],
      });
      if (document.body) {
        observer.observe(document.body, { childList: true });
      }
      attachRuntimeStyle();
    }

    sync();

    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        attachRuntimeStyle();
        sync();
      }
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [brand, resolvedTheme]);

  return null;
}
