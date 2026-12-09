import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DateObject,
  gregorian,
  gregorianEn,
  persian,
  persianFa,
  unwrapDefault,
} from "../lib/date-object-interop.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PACKAGE_ROOT = path.resolve(HERE, "../..");
const DIST_DIR = path.join(PACKAGE_ROOT, "dist");

describe("CJS/ESM interop for date-picker dependencies", () => {
  it("unwrapDefault unwraps single and double-wrapped CJS default objects", () => {
    const fn = () => "ok";
    const forwardRefLike = {
      $$typeof: Symbol.for("react.forward_ref"),
      render: fn,
    };

    expect(unwrapDefault(fn)).toBe(fn);
    expect(unwrapDefault(forwardRefLike)).toBe(forwardRefLike);
    expect(unwrapDefault({ __esModule: true, default: fn })).toBe(fn);
    expect(
      unwrapDefault({ __esModule: true, default: { default: forwardRefLike } }),
    ).toBe(forwardRefLike);
    expect(unwrapDefault({ default: undefined })).toEqual({
      default: undefined,
    });
    expect(unwrapDefault(null)).toBeNull();
  });

  it("exposes unwrapped DateObject constructor, calendars, and locales", () => {
    expect(typeof DateObject).toBe("function");
    expect("default" in DateObject).toBe(false);

    const sample = new DateObject({
      year: 2026,
      month: 11,
      day: 15,
      calendar: gregorian,
      locale: persianFa,
    }).convert(persian);
    expect(sample.format("YYYY/MM/DD")).toBe("۱۴۰۵/۰۸/۲۴");

    for (const entry of [gregorian, persian, gregorianEn, persianFa]) {
      expect(typeof entry).toBe("object");
      expect(entry).not.toBeNull();
      expect("default" in entry).toBe(false);
    }
    expect(gregorian.name).toBe("gregorian");
    expect(persian.name).toBe("persian");
    expect(gregorianEn.name).toBe("gregorian_en");
    expect(persianFa.name).toBe("persian_fa");
  });

  it("loads and renders built ESM modules in plain Node without CJS wrapper crashes", () => {
    const builtFiles = [
      "lib/date-object-interop.js",
      "composed/date-picker.js",
      "composed/date-time-picker.js",
      "composed/wheel-date-shared.js",
      "composed/use-calendar-keyboard.js",
      "experimental.js",
    ].map((file) => path.join(DIST_DIR, file));

    if (!builtFiles.every((file) => fs.existsSync(file))) {
      // Built dist/ may not exist before the first `build`; verify raw Node ESM resolution instead.
      const nodeBin = path.basename(process.execPath).startsWith("node")
        ? process.execPath
        : "node";
      const out = execFileSync(
        nodeBin,
        [
          "--input-type=module",
          "-e",
          `
          import { createRequire } from "node:module";
          const req = createRequire(${JSON.stringify(path.join(PACKAGE_ROOT, "package.json"))});
          const rmdp = await import(req.resolve("react-multi-date-picker"));
          const rdo = await import(req.resolve("react-date-object"));
          const unwrap = (m) => {
            let cur = m;
            for (let i = 0; i < 3 && cur && typeof cur === "object" && "default" in cur && cur.default !== undefined; i++) {
              cur = cur.default;
            }
            return cur;
          };
          const Picker = unwrap(rmdp.default);
          const DO = unwrap(rdo.default);
          if (typeof DO !== "function") throw new Error("DateObject is not constructible");
          if (!Picker || "default" in Picker) throw new Error("DatePicker remains wrapped");
          console.log(JSON.stringify({ ok: true, pickerType: typeof Picker, dateType: typeof DO }));
          `,
        ],
        { encoding: "utf8" },
      );
      expect(JSON.parse(out.trim())).toEqual({
        ok: true,
        pickerType: "object",
        dateType: "function",
      });
      return;
    }

    const nodeBin = path.basename(process.execPath).startsWith("node")
      ? process.execPath
      : "node";
    const script = `
      import { createRequire } from "node:module";
      const req = createRequire(${JSON.stringify(path.join(PACKAGE_ROOT, "package.json"))});
      const React = await import(req.resolve("react"));
      const ReactDOMServer = await import(req.resolve("react-dom/server"));
      const interop = await import(${JSON.stringify(path.join(DIST_DIR, "lib/date-object-interop.js"))});
      const { DatePicker } = await import(${JSON.stringify(path.join(DIST_DIR, "composed/date-picker.js"))});
      const { DateTimePicker } = await import(${JSON.stringify(path.join(DIST_DIR, "composed/date-time-picker.js"))});
      const { isoToJalali } = await import(${JSON.stringify(path.join(DIST_DIR, "composed/wheel-date-shared.js"))});
      const { describeCalendarDay } = await import(${JSON.stringify(path.join(DIST_DIR, "composed/use-calendar-keyboard.js"))});
      const { LocalePreferenceProvider } = await import(${JSON.stringify(path.join(DIST_DIR, "locale-preference.js"))});
      const experimental = await import(${JSON.stringify(path.join(DIST_DIR, "experimental.js"))});
      const rmdpMod = await import(req.resolve("react-multi-date-picker"));

      if (typeof interop.DateObject !== "function") {
        throw new Error("Expected unwrapped DateObject constructor");
      }
      const RawDatePicker = interop.unwrapDefault(rmdpMod.default);
      if (!RawDatePicker || "default" in RawDatePicker) {
        throw new Error("Expected unwrapped react-multi-date-picker component");
      }

      const rawHtml = ReactDOMServer.renderToString(
        React.createElement(RawDatePicker, {
          value: new interop.DateObject({
            year: 2026,
            month: 11,
            day: 15,
            calendar: interop.gregorian,
            locale: interop.persianFa,
          }).convert(interop.persian),
          calendar: interop.persian,
          locale: interop.persianFa,
        }),
      );

      const pickerHtml = ReactDOMServer.renderToString(
        React.createElement(
          LocalePreferenceProvider,
          { storageKey: "node-esm-test", locales: ["en", "fa"], defaultLocale: "en" },
          React.createElement(DatePicker, {
            value: "2026-11-15",
            locale: "fa",
            onValueChange: () => {},
          }),
          React.createElement(DateTimePicker, {
            value: "2026-10-11T09:26:00.000Z",
            locale: "fa",
            onValueChange: () => {},
          }),
        ),
      );

      const jalali = isoToJalali("2026-11-15");
      const label = describeCalendarDay("2026-11-15", {
        calendar: interop.persian,
        locale: interop.persianFa,
      });

      console.log(JSON.stringify({
        hasExperimentalExports: typeof experimental.DatePicker === "function" && typeof experimental.DateTimePicker === "function",
        rawRendered: rawHtml.includes("rmdp-input"),
        pickerRendered: pickerHtml.includes("۱۴۰۵/۰۸/۲۴"),
        jalali,
        label,
      }));
    `;

    const stdout = execFileSync(
      nodeBin,
      ["--input-type=module", "-e", script],
      {
        encoding: "utf8",
      },
    );
    expect(JSON.parse(stdout.trim())).toEqual({
      hasExperimentalExports: true,
      rawRendered: true,
      pickerRendered: true,
      jalali: { year: 1405, month: 8, day: 24 },
      label: "۲۴ آبان ۱۴۰۵",
    });
  });
});
