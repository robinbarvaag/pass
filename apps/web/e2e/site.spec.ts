import { audit, expect, expectOneH1, test } from "./support";

// Site-wide: the accessibility statement (K10) and the language switcher (§6.12).

const STATEMENT = "/tilgjengelighetserklaering";

test("the footer links to the accessibility statement", async ({ page }) => {
  await page.goto("/");
  const footerLink = page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Tilgjengelighetserklæring" });
  await expect(footerLink).toHaveAttribute("href", STATEMENT);
  await Promise.all([page.waitForURL(`**${STATEMENT}`), footerLink.click()]);
  await expectOneH1(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tilgjengelighetserklæring");
  await audit(page);
});

test("the English statement is linked from the English footer", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  const footerLink = page
    .getByRole("contentinfo")
    .getByRole("link", { name: /Accessibility statement/i });
  await Promise.all([page.waitForURL("**/en/**"), footerLink.click()]);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expectOneH1(page);
  await audit(page);
});

// Known gap: the not-found text, the way home and noindex are in the server HTML (also without
// JavaScript), but with cacheComponents the prerendered shell has already been sent with 200.
// Only the status code is missing; a real 404 needs a slug check in the proxy.
const SOFT_404 =
  "Next 16 cacheComponents: the not-found page answers 200 (soft 404). Needs a known-slug " +
  "check in proxy.ts that rewrites with status 404.";

test("an unknown page shows the not-found text with a way home", async ({ page }) => {
  await page.goto("/finnes-ikke");
  await expectOneH1(page);
  await expect(page.getByRole("main").getByRole("link").first()).toBeVisible();
  await audit(page);
});

test("an unknown page answers with status 404", async ({ page }) => {
  test.fixme(true, SOFT_404);
  const response = await page.goto("/en/finnes-ikke");
  expect(response?.status()).toBe(404);
});

test.describe("language switcher", () => {
  const languages = (page: import("@playwright/test").Page) =>
    page.getByRole("contentinfo").getByRole("navigation", { name: "Språk / Language" });

  test("English keeps the page when it is translated", async ({ page }) => {
    await page.goto(STATEMENT);
    const english = languages(page).getByRole("link", { name: "English" });
    await expect(english).toHaveAttribute("lang", "en");
    await Promise.all([page.waitForURL("**/en/**"), english.click()]);
    expect(new URL(page.url()).pathname).toBe("/en/accessibility-statement");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expectOneH1(page);
    await audit(page);

    // And back again.
    await Promise.all([
      page.waitForURL(`**${STATEMENT}`),
      languages(page).getByRole("link", { name: "Norsk" }).click(),
    ]);
    await expect(page.locator("html")).toHaveAttribute("lang", "nb");
  });

  test("search keeps the page in every language", async ({ page }) => {
    await page.goto("/sok");
    await expect(languages(page).getByRole("link", { name: "English" })).toHaveAttribute(
      "href",
      "/en/sok",
    );
    await expect(languages(page).getByRole("link", { name: "Polski" })).toHaveAttribute(
      "href",
      "/pl/sok",
    );
  });

  test("the current language is marked", async ({ page }) => {
    await page.goto("/pl");
    await expect(languages(page).getByRole("link", { name: "Polski" })).toHaveAttribute(
      "aria-current",
      /.+/,
    );
  });

  test("an untranslated page falls back to the language's home page", async ({ page }) => {
    await page.goto("/faktura");
    await expect(languages(page).getByRole("link", { name: "English" })).toHaveAttribute(
      "href",
      "/en",
    );
  });
});
