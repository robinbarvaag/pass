import { audit, expect, expectOneH1, scriptsDisabled, test } from "./support";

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

// Known gap (integration report): notFound() in the partly prerendered [slug] route sends an
// empty <html id="__next_error__"> shell. The text only appears once JavaScript runs, and the
// production build can answer with 200 (soft 404) because the shell has already been sent.
const SOFT_404 =
  "Next 16 notFound() in the PPR [slug] route: empty __next_error__ shell without JavaScript " +
  "and status 200 in production. Needs a fix at framework level or a slug check before render.";

test("an unknown page shows the not-found text with a way home", async ({ page }) => {
  test.fixme(scriptsDisabled(), SOFT_404);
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
