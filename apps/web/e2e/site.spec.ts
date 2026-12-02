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

// Unknown pages: proxy.ts checks the slug against the published list and serves the prerendered
// /<locale>/404 instead, so the status is a real 404 and the localised text is server HTML.

test("an unknown page shows the not-found text with a way home", async ({ page }) => {
  await page.goto("/finnes-ikke");
  await expectOneH1(page);
  await expect(page.getByRole("main").getByRole("link").first()).toBeVisible();
  await audit(page);
});

const UNKNOWN_PAGES = [
  { path: "/finnes-ikke", lang: "nb", title: "Vi fant ikke siden", home: "/" },
  { path: "/en/finnes-ikke", lang: "en", title: "We could not find the page", home: "/en" },
  {
    path: "/de/gibt-es-nicht",
    lang: "de",
    title: "Wir haben die Seite nicht gefunden",
    home: "/de",
  },
  { path: "/es/no-existe", lang: "es", title: "No encontramos la página", home: "/es" },
  { path: "/pl/nie-istnieje", lang: "pl", title: "Nie znaleźliśmy strony", home: "/pl" },
  { path: "/en/finnes/ikke", lang: "en", title: "We could not find the page", home: "/en" },
  // A nb slug under another locale is not that locale's page (the English slug is /en/invoice).
  { path: "/en/faktura", lang: "en", title: "We could not find the page", home: "/en" },
];

for (const unknown of UNKNOWN_PAGES) {
  test(`an unknown page answers with status 404: ${unknown.path}`, async ({ page }) => {
    const response = await page.goto(unknown.path);
    expect(response?.status()).toBe(404);
    // The address bar keeps the URL that was asked for.
    expect(new URL(page.url()).pathname).toBe(unknown.path);
    await expect(page.locator("html")).toHaveAttribute("lang", unknown.lang);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(unknown.title);
    // In the server HTML; with JavaScript the not-found boundary adds its own as well.
    await expect(page.locator('meta[name="robots"][content="noindex"]').first()).toBeAttached();
    const home = page.getByRole("main").getByRole("link").first();
    await expect(home).toHaveAttribute("href", unknown.home);
  });
}

test("the 404 text is in the server HTML", async ({ request }) => {
  const response = await request.get("/en/finnes-ikke");
  expect(response.status()).toBe(404);
  const html = await response.text();
  expect(html).toContain('<html lang="en"');
  expect(html).toContain("We could not find the page");
  expect(html).toContain('<meta name="robots" content="noindex"/>');
});

test("known pages still answer 200", async ({ request }) => {
  const known = [
    "/",
    "/en",
    STATEMENT,
    "/en/accessibility-statement",
    "/sok",
    "/faktura",
    "/en/invoice",
    "/es/factura",
    "/de/rechnung",
    "/pl/faktura",
  ];
  for (const path of known) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
});

test.describe("language switcher", () => {
  // Named in the page language plus «Language» («Språk / Language», «Język / Language», …).
  const languages = (page: import("@playwright/test").Page) =>
    page.getByRole("contentinfo").getByRole("navigation", { name: /Language$/ });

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
    // «Foreign vehicles» has an English source and no bokmål version.
    await page.goto("/en/foreign-vehicles");
    await expect(languages(page).getByRole("link", { name: "Norsk" })).toHaveAttribute("href", "/");
    await expect(languages(page).getByRole("link", { name: "Polski" })).toHaveAttribute(
      "href",
      "/pl/pojazdy-zagraniczne",
    );
  });

  test("a reference page links its version in every language", async ({ page }) => {
    await page.goto("/betaling");
    await expect(languages(page).getByRole("link", { name: "English" })).toHaveAttribute(
      "href",
      "/en/payment",
    );
    await expect(languages(page).getByRole("link", { name: "Polski" })).toHaveAttribute(
      "href",
      "/pl/platnosc",
    );
  });
});
