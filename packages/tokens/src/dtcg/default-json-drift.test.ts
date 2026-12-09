import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { DEFAULT_BRAND_M3_ROLES } from "../default-brand-roles.js";
import { defaultTokensRaw } from "../default-tokens-raw.js";
import { resolveBrandTokensFromConfig } from "./brand-pipeline.js";
import {
  CONTRAST_LEVELS,
  DEFAULT_BRAND_FONT,
  DEFAULT_BRAND_SEEDS,
} from "./constants.js";
import {
  buildDtcgDefaultDocument,
  dtcgDocumentToLegacyScales,
  dtcgDocumentToOrbitTokensRaw,
} from "./dtcg-document.js";
import type { DtcgDocument } from "./types.js";

const defaultJsonPath = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "default.json",
);

describe("src/default.json drift", () => {
  it("deep-equals buildDtcgDefaultDocument for the legacy scales it carries", () => {
    const committed = JSON.parse(
      readFileSync(defaultJsonPath, "utf8"),
    ) as DtcgDocument;
    const rebuilt = buildDtcgDefaultDocument(
      dtcgDocumentToLegacyScales(committed),
    );
    expect(rebuilt).toEqual(committed);
  });

  it("deep-equals generated defaultTokensRaw and DEFAULT_BRAND_M3_ROLES", () => {
    const committed = JSON.parse(
      readFileSync(defaultJsonPath, "utf8"),
    ) as DtcgDocument;
    expect(defaultTokensRaw).toEqual(dtcgDocumentToOrbitTokensRaw(committed));

    const resolved = resolveBrandTokensFromConfig({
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
      shape: "default",
      density: "default",
      motion: "standard",
      contrast: "standard",
    });

    for (const contrast of CONTRAST_LEVELS) {
      expect(DEFAULT_BRAND_M3_ROLES.light[contrast]).toEqual(
        resolved.schemes.light[contrast].m3,
      );
      expect(DEFAULT_BRAND_M3_ROLES.dark[contrast]).toEqual(
        resolved.schemes.dark[contrast].m3,
      );
    }
  });
});
