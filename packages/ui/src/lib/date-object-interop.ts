import DateObjectImport, {
  type Calendar,
  type Locale,
} from "react-date-object";
// @ts-expect-error react-date-object ships no .d.ts entries for .js subpaths
import gregorianImport from "react-date-object/calendars/gregorian.js";
// @ts-expect-error react-date-object ships no .d.ts entries for .js subpaths
import persianImport from "react-date-object/calendars/persian.js";
// @ts-expect-error react-date-object ships no .d.ts entries for .js subpaths
import gregorianEnImport from "react-date-object/locales/gregorian_en.js";
// @ts-expect-error react-date-object ships no .d.ts entries for .js subpaths
import persianFaImport from "react-date-object/locales/persian_fa.js";

const MAX_UNWRAP_DEPTH = 3;

/**
 * Unwraps CommonJS default exports under Node-style ESM interop, where
 * `module.exports` or `{ __esModule: true, default }` arrives wrapped in one
 * or more `{ default }` layers instead of the underlying component or class.
 */
export function unwrapDefault<T>(mod: T): T {
  let current: unknown = mod;
  for (let depth = 0; depth < MAX_UNWRAP_DEPTH; depth += 1) {
    if (
      current !== null &&
      typeof current === "object" &&
      "default" in current &&
      (current as { default?: unknown }).default !== undefined
    ) {
      current = (current as { default: unknown }).default;
    } else {
      break;
    }
  }
  return current as T;
}

export type DateObject = DateObjectImport;

export const DateObject = unwrapDefault(DateObjectImport);
export const gregorian: Calendar = unwrapDefault(gregorianImport as Calendar);
export const persian: Calendar = unwrapDefault(persianImport as Calendar);
export const gregorianEn: Locale = unwrapDefault(gregorianEnImport as Locale);
export const persianFa: Locale = unwrapDefault(persianFaImport as Locale);
