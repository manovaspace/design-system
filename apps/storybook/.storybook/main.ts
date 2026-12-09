import path from "node:path";
import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";
import { mergeConfig } from "vite";

const storybookDir = path.dirname(fileURLToPath(import.meta.url));
const packagesDir = path.resolve(storybookDir, "../../../packages");

const storybookRefs = parseStorybookRefs(process.env.STORYBOOK_REFS);

const config: StorybookConfig = {
  stories: [
    "../../../packages/ui/src/**/*.stories.@(ts|tsx)",
    "../src/**/*.stories.@(ts|tsx)",
    "../../../packages/ui/src/**/*.mdx",
    "../src/**/*.mdx",
  ],
  typescript: {
    reactDocgen: "react-docgen-typescript",
  },
  features: {
    componentsManifest: true,
  },

  addons: [
    getAbsolutePath("@storybook/addon-docs"),
    getAbsolutePath("@storybook/addon-a11y"),
    getAbsolutePath("@storybook/addon-themes"),
    getAbsolutePath("@storybook/addon-mcp"),
  ],

  // Production builds can compose external product Storybooks via STORYBOOK_REFS
  // (JSON map of ref id to { title?, url }). Dev and plain builds leave this unset.
  ...(storybookRefs ? { refs: storybookRefs } : {}),

  framework: {
    name: getAbsolutePath("@storybook/react-vite"),
    options: {},
  },

  async viteFinal(config) {
    return mergeConfig(config, {
      base: process.env.STORYBOOK_BASE ?? "/",
      plugins: [tailwindcss()],
      resolve: {
        alias: [
          {
            find: "@manovaspace/ui/experimental",
            replacement: path.join(packagesDir, "ui/src/experimental.ts"),
          },
          {
            find: "@manovaspace/ui/icons/solid",
            replacement: path.join(packagesDir, "ui/src/icons-solid.ts"),
          },
          {
            find: "@manovaspace/ui/icons/brand",
            replacement: path.join(packagesDir, "ui/src/icons-brand.ts"),
          },
          {
            find: "@manovaspace/ui/icons",
            replacement: path.join(packagesDir, "ui/src/icons.ts"),
          },
          {
            find: "@manovaspace/ui/motion",
            replacement: path.join(packagesDir, "ui/src/motion/index.tsx"),
          },
          {
            find: "@manovaspace/ui/loading",
            replacement: path.join(packagesDir, "ui/src/loading"),
          },
          {
            find: "@manovaspace/ui",
            replacement: path.join(packagesDir, "ui/src"),
          },
        ],
        dedupe: ["react", "react-dom"],
      },
    });
  },
};

export default config;

function getAbsolutePath(value: string): string {
  return path.dirname(
    fileURLToPath(import.meta.resolve(`${value}/package.json`)),
  );
}

type StorybookRefEntry = { title: string; url: string };

function parseStorybookRefs(
  raw: string | undefined,
): Record<string, StorybookRefEntry> | undefined {
  if (!raw?.trim()) return undefined;
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error(
      "STORYBOOK_REFS must be a JSON object mapping id to { title?, url }",
    );
  }
  const refs: Record<string, StorybookRefEntry> = {};
  for (const [key, value] of Object.entries(parsed)) {
    if (
      typeof value !== "object" ||
      value === null ||
      typeof (value as { url?: unknown }).url !== "string"
    ) {
      throw new Error(`STORYBOOK_REFS["${key}"] must have a string url`);
    }
    const entry = value as { title?: unknown; url: string };
    refs[key] = {
      title: typeof entry.title === "string" ? entry.title : key,
      url: entry.url,
    };
  }
  return Object.keys(refs).length > 0 ? refs : undefined;
}
