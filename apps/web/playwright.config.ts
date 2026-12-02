import path from "node:path";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";
import { defineConfig, devices } from "@playwright/test";

// @next/env is CommonJS; Node's ESM loader (Playwright runs this file as ESM) has no named export.
const { loadEnvConfig } = nextEnv;

// T-15: end-to-end journeys with axe on the running site. Runs with Node, never Bun (PLAN §8.1):
// `bun run e2e` calls Playwright's CLI through node. Reuses a dev server on :3000 when one runs.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
loadEnvConfig(root, true, undefined, true);

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";
// The public prototype sits behind a Basic-auth gate when SITE_PASSWORD is set (src/proxy.ts).
const password = process.env.SITE_PASSWORD;
const desktop = devices["Desktop Chrome"];

export default defineConfig({
  testDir: "./e2e",
  // A dev server compiles each route on first visit; the first hit can take several seconds.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // One retry: a dev server reloads the page on hot updates, which can cut an axe run short.
  // Playwright reports such a pass as «flaky», so it stays visible.
  retries: 1,
  workers: process.env.CI ? 2 : 3,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL,
    locale: "nb-NO",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    ...(password ? { httpCredentials: { username: "e2e", password } } : {}),
  },
  projects: [
    { name: "mobile-390", use: { ...desktop, viewport: { width: 390, height: 844 } } },
    { name: "tablet-820", use: { ...desktop, viewport: { width: 820, height: 1180 } } },
    { name: "desktop-1440", use: { ...desktop, viewport: { width: 1440, height: 900 } } },
    {
      // Every journey must work as plain HTML forms and links (P5): ARIA comes from the server.
      name: "no-js-390",
      use: { ...desktop, viewport: { width: 390, height: 844 }, javaScriptEnabled: false },
    },
  ],
  webServer: {
    command: "bun run dev",
    url: baseURL,
    reuseExistingServer: true,
    timeout: 180_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
