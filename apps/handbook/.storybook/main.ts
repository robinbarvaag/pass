import type { StorybookConfig } from "@storybook/react-vite";

// builder-vite (11.0.0) keys its story importers by pathe.relative(process.cwd(), importPath),
// which treats «c:» and «C:» as different drives. Started from a lowercase-drive cwd (VS Code on
// Windows), every key becomes absolute, nothing matches index.json and `storybook dev` shows
// «importers[path] is not a function». Normalise the drive letter before Storybook reads it.
const cwd = process.cwd();
if (/^[a-z]:/.test(cwd)) process.chdir(cwd.charAt(0).toUpperCase() + cwd.slice(1));

// Profilhåndbok + komponentkatalog (PLAN §3.3 apps/handbook, K04/K05).
const config: StorybookConfig = {
  framework: { name: "@storybook/react-vite", options: {} },
  stories: [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(ts|tsx)",
    "../../../packages/ui/src/**/*.stories.@(ts|tsx)",
  ],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  staticDirs: [{ from: "../../../docs/concept/brand", to: "/brand" }],
  // Konseptet først, så grunnmur og byggeklosser, skjermene til slutt.
  storySorts: [
    { order: ["Konsept", "Grunnmur", "Signal", "Komponenter", "Mønstre", "Skjermer", "Avvik"] },
  ],
  core: { disableTelemetry: true },
};

export default config;
