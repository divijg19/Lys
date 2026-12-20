import { resolve } from "node:path";
import type { StorybookConfig } from "@storybook/nextjs-vite";
import tailwindcss from "@tailwindcss/vite";

const config: StorybookConfig = {
  // Project front matter belongs to Velite. Only Storybook docs are raw MDX.
  stories: ["../src/components/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-links"],
  framework: {
    name: "@storybook/nextjs-vite",
    options: {},
  },
  staticDirs: ["../public"],
  // Storybook runs Vite, so Tailwind needs its Vite plugin: the app's Turbopack loader does not
  // apply here, and there is no PostCSS config to fall back on any more.
  async viteFinal(viteConfig) {
    viteConfig.resolve ??= {};
    const aliases = viteConfig.resolve.alias ?? {};
    const paths = { "@": resolve("src"), "#velite": resolve(".velite/index.js") };
    viteConfig.resolve.alias = Array.isArray(aliases)
      ? [...aliases, ...Object.entries(paths).map(([find, replacement]) => ({ find, replacement }))]
      : { ...aliases, ...paths };
    viteConfig.plugins = [...(viteConfig.plugins ?? []), tailwindcss()];
    return viteConfig;
  },
};
export default config;
