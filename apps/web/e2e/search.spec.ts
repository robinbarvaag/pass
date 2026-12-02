import { audit, expect, expectOneH1, test } from "./support";

// «Søk eller spør» (PLAN §6.7): the deterministic ladder, without JavaScript.

test("«faktura» finds the faktura task", async ({ page }) => {
  await page.goto("/sok?q=faktura");
  await expectOneH1(page);
  await expect(page.getByRole("searchbox")).toHaveValue("faktura");
  const tasks = page.getByRole("region", { name: "Oppgaver" });
  const hit = tasks.getByRole("link", { name: /Jeg har fått en faktura/ });
  await expect(hit).toHaveAttribute("href", "/faktura");
  await audit(page);

  await Promise.all([page.waitForURL("**/faktura"), hit.click()]);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Hvem står øverst på fakturaen?",
  );
});

test("a postcode offers the postcode route", async ({ page }) => {
  await page.goto("/sok?q=5003");
  await expectOneH1(page);
  const card = page.getByRole("region", { name: "Postnummer 5003" });
  const link = card.getByRole("link", { name: /5003/ });
  await expect(link).toHaveAttribute("href", "/finn-bompengeselskap?postnummer=5003");
  await audit(page);

  await Promise.all([page.waitForURL(/postnummer=5003/), link.click()]);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ferde kan hjelpe deg");
});

test("a national identity number is never echoed back", async ({ page }) => {
  const nin = "12345678901";
  // The server answers with a redirect before rendering anything, so the number is never in a
  // page or its payload (also in a production build, where the page shell streams first).
  const raw = await page.request.get(`/sok?q=${nin}`, { maxRedirects: 0 });
  expect(raw.status()).toBe(303);
  expect(raw.headers().location).toMatch(/\/sok\?stoppet=personopplysninger$/);

  await page.goto(`/sok?q=${nin}`);
  await expectOneH1(page);
  // Not in the address bar (history, Referer, server logs), not in the field, not on the page.
  expect(page.url()).not.toContain(nin);
  await expect(page.getByRole("searchbox")).toHaveValue("");
  expect(await page.content()).not.toContain(nin);
  await expect(page).not.toHaveTitle(new RegExp(nin));
  await expect(page.getByRole("heading", { name: /personopplysninger/, level: 2 })).toBeVisible();
  await audit(page);
});

test("an empty search shows the task list", async ({ page }) => {
  await page.goto("/sok");
  await expectOneH1(page);
  await audit(page);
});
