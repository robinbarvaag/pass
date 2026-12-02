import AxeBuilder from "@axe-core/playwright";
import { test as base, expect, type Page } from "@playwright/test";

/** PLAN §6.12: the WCAG 2.1 A/AA rule set. */
export const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

/**
 * `next dev` floats its dev-tools button over the bottom-left corner, where it covers real
 * controls at 390 px. It is not part of the site, so the tests hide it (the build has none).
 */
export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.addInitScript(() => {
      document.addEventListener("DOMContentLoaded", () => {
        const style = document.createElement("style");
        style.textContent = "nextjs-portal { display: none !important; }";
        document.head.append(style);
      });
    });
    await provide(page);
  },
});

export { expect };

/** Zero axe violations on the page as it is now. The dev-mode overlay is not part of the site. */
export async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(AXE_TAGS)
    .exclude("nextjs-portal")
    .analyze();
  const summary = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    targets: v.nodes.slice(0, 5).map((n) => n.target.join(" ")),
  }));
  expect(summary, `axe violations on ${page.url()}`).toEqual([]);
}

/** Reflow (WCAG 1.4.10): nothing may scroll sideways. */
export async function expectNoHorizontalOverflow(page: Page) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth, `horizontal overflow on ${page.url()}`).toBeLessThanOrEqual(innerWidth);
}

/** True in the no-JS project. */
export function scriptsDisabled(): boolean {
  return test.info().project.use.javaScriptEnabled === false;
}

/**
 * What every visited page must pass: axe and no sideways scroll.
 *
 * Axe needs scripts, so in the no-JS project the same URL (all wizard state is in it) is opened
 * in a second page that gets the server HTML with every <script> removed and every <noscript>
 * unwrapped. The page runs none of its own code, so axe sees what a no-JS visitor gets.
 */
export async function audit(page: Page) {
  if (!scriptsDisabled()) {
    await expectNoAxeViolations(page);
    await expectNoHorizontalOverflow(page);
    return;
  }
  const browser = page.context().browser();
  if (!browser) throw new Error("No browser to open the audit page in");
  const { httpCredentials } = test.info().project.use;
  // Playwright Test merges the project's `use` into newContext, so turn scripts back on here.
  const context = await browser.newContext({
    javaScriptEnabled: true,
    viewport: page.viewportSize(),
    ...(httpCredentials ? { httpCredentials } : {}),
  });
  try {
    await context.route("**/*", async (route) => {
      const request = route.request();
      if (request.resourceType() === "script") return route.abort();
      if (!request.isNavigationRequest()) return route.continue();
      const response = await route.fetch();
      const html = (await response.text())
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<\/?noscript>/gi, "");
      return route.fulfill({ response, body: html });
    });
    const shadow = await context.newPage();
    await shadow.goto(page.url());
    await expectNoAxeViolations(shadow);
    await expectNoHorizontalOverflow(shadow);
  } finally {
    await context.close();
  }
}

/** The page's <h1>s. Every page has exactly one. */
export async function expectOneH1(page: Page) {
  await expect(page.locator("h1")).toHaveCount(1);
}

/** «Steg 2 av 3» in the step signal, as numbers. */
export async function stepSignal(page: Page): Promise<{ current: number; total: number }> {
  const text = await page
    .getByRole("main")
    .getByText(/^Steg \d+ av \d+/)
    .first()
    .textContent();
  const match = /Steg (\d+) av (\d+)/.exec(text ?? "");
  if (!match) throw new Error(`No step signal in «${text}»`);
  return { current: Number(match[1]), total: Number(match[2]) };
}

/**
 * Picks a radio the way a user does: by clicking its label (the invoice-sender tiles lay the
 * label over the input). Falls back to the input when it has no label element.
 */
export async function chooseRadio(page: Page, name: string | RegExp) {
  const main = page.getByRole("main");
  const radio = main.getByRole("radio", { name, exact: typeof name === "string" });
  const id = await radio.getAttribute("id");
  const label = id ? main.locator(`label[for="${id}"]`) : null;
  if (label && (await label.count()) === 1) await label.click();
  else await radio.check();
  await expect(radio).toBeChecked();
}

/** Clicks «Neste» (or another submit) and waits for the GET form to load the next step. */
export async function submit(page: Page, name: string | RegExp = "Neste") {
  const before = page.url();
  await Promise.all([
    page.waitForURL((url) => url.href !== before),
    page.getByRole("main").getByRole("button", { name }).click(),
  ]);
}
