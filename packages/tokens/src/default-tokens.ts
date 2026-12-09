import raw from "./default.json" with { type: "json" };
import { defaultTokensRaw } from "./default-tokens-raw.js";
import type { DtcgDocument } from "./dtcg/types.js";
import { resolveTokens } from "./resolve-tokens.js";

export const defaultDtcgDocument = raw as unknown as DtcgDocument;
export { defaultTokensRaw };
export const defaultTokens = resolveTokens(defaultTokensRaw);
