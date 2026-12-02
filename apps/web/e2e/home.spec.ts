import { audit, expect, expectOneH1, test } from "./support";

// S1 Hjem in bokmål and one target language (T-15: nb + pl).
const homes = [
  { path: "/", lang: "nb" },
  { path: "/pl", lang: "pl" },
];

for (const { path, lang } of homes) {
  test.describe(`home ${lang}`, () => {
    test("has the page language, one h1 and passes axe", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expectOneH1(page);
      await expect(page.getByRole("main")).toBeVisible();
      await audit(page);
    });

    test("the skip link is the first stop and moves focus to main", async ({ page }) => {
      await page.goto(path);
      await page.keyboard.press("Tab");
      const skip = page.locator('a[href="#main"]');
      await expect(skip).toBeFocused();
      await expect(skip).toBeVisible();
      await expect(skip).not.toHaveText("");
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/#main$/);
      await expect(page.locator("main#main")).toBeFocused();
    });
  });
}

test("the home search sends the question to /sok", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("main").getByRole("search");
  await search.getByRole("searchbox").fill("faktura");
  await Promise.all([page.waitForURL(/\/sok\?/), search.getByRole("button").click()]);
  expect(new URL(page.url()).searchParams.get("q")).toBe("faktura");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Søk");
});
