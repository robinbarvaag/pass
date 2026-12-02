import type { Page } from "@playwright/test";
import { audit, expect, expectOneH1, submit, test } from "./support";

// Bompengekalkulator (PLAN §6.8, K40): a GET form that works without JavaScript, answered on our
// server from fixtures. Prices depend on the day and the hour, so every trip here names both:
// Wednesday 2 December 2026 at 07:30 is rush hour in Bergen.
const PATH = "/bompengekalkulator";
const WHEN = "dato=2026-12-02&tid=07:30";
const FLESLAND_BERGEN = `${PATH}?fra=bergen-lufthavn&til=bergen-sentrum&${WHEN}`;

const main = (page: Page) => page.getByRole("main");

/** Every request the page makes goes to the site itself: no map tiles, fonts or APIs elsewhere. */
function recordForeignHosts(page: Page, baseURL: string | undefined): string[] {
  const own = new URL(baseURL ?? "http://localhost:3000").host;
  const foreign: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (!/^https?:$/.test(url.protocol)) return;
    if (url.host !== own) foreign.push(url.host);
  });
  return foreign;
}

test("the empty calculator shows the form and example trips", async ({ page }) => {
  await page.goto(PATH);
  await expectOneH1(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bompengekalkulator");
  await expect(page).toHaveTitle(/^Bompengekalkulator/);
  await expect(main(page).getByRole("combobox", { name: "Fra" })).toBeVisible();
  await expect(main(page).getByRole("combobox", { name: "Til" })).toBeVisible();
  await expect(main(page).getByRole("heading", { name: "Prisen kommer her" })).toBeVisible();
  await expect(main(page).locator("#resultat")).toHaveCount(0);
  await expect(
    main(page).getByRole("link", { name: "Bergen lufthavn Flesland – Bergen sentrum" }),
  ).toBeVisible();
  await audit(page);
});

test("Flesland to Bergen sentrum: total, four passages and the saving", async ({ page }) => {
  await page.goto(FLESLAND_BERGEN);
  const total = main(page).getByRole("region", {
    name: "Bergen lufthavn Flesland – Bergen sentrum",
  });
  await expect(total).toContainText("216");
  await expect(total).toContainText("uten avtale");
  await expect(total).toContainText("Med brikke og avtale: 30 kr");
  await expect(total).toContainText("4 bomstasjoner");

  const passages = main(page).getByRole("region", { name: "Passeringer (4)" });
  await expect(passages.getByRole("heading", { level: 3 })).toHaveText([
    "Flyplassvegen",
    "Rv580 Fritz-C-Riebers veg, mot nord",
    "Fjøsangerveien",
    "Nyebroen",
  ]);

  const saving = main(page).getByRole("region", { name: "Spar 186 kr med avtale" });
  await expect(saving).toBeVisible();
  await expect(saving.getByRole("link", { name: "Skaff brikke og avtale" })).toBeVisible();
  await audit(page);
});

test("the agreement switch puts the agreement price first", async ({ page }) => {
  await page.goto(`${FLESLAND_BERGEN}&avtale=ja`);
  const total = main(page).getByRole("region", {
    name: "Bergen lufthavn Flesland – Bergen sentrum",
  });
  await expect(total).toContainText("med brikke og avtale");
  await expect(total).toContainText("Uten avtale: 216 kr");
});

test("the same place twice comes back with an error summary", async ({ page }) => {
  await page.goto(`${PATH}?fra=bergen-sentrum&til=bergen-sentrum&${WHEN}`);
  await expect(page).toHaveTitle(/^Feil: Bompengekalkulator/);
  const summary = main(page).getByRole("group", {
    name: "Før vi kan regne ut prisen, må du rette dette:",
  });
  const link = summary.getByRole("link", {
    name: "Fra og til er samme sted. Velg et annet sted å kjøre til.",
  });
  await expect(link).toHaveAttribute("href", "#kalkulator-to");
  await expect(main(page).getByRole("combobox", { name: "Til" })).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await audit(page);
});

test("Bergen sentrum to Flesland passes no toll station", async ({ page }) => {
  await page.goto(`${PATH}?fra=bergen-sentrum&til=bergen-lufthavn&${WHEN}`);
  const total = main(page).getByRole("region", {
    name: "Bergen sentrum – Bergen lufthavn Flesland",
  });
  await expect(total).toContainText("Ingen bomstasjoner");
  await expect(main(page).getByRole("region", { name: /^Passeringer/ })).toHaveCount(0);
  await expect(main(page).getByRole("heading", { name: "En annen vei kan koste" })).toBeVisible();
  await audit(page);
});

test("a pair without a route says so and offers the routes there are", async ({ page }) => {
  await page.goto(`${PATH}?fra=bergen-sentrum&til=oslo-sentrum&${WHEN}`);
  const alert = main(page).locator("#resultat");
  await expect(alert).toHaveAttribute("data-color", "info");
  await expect(
    alert.getByRole("heading", { name: "Denne strekningen har vi ikke i prototypen ennå" }),
  ).toBeVisible();
  await expect(
    alert.getByRole("link", { name: "Bergen sentrum – Bergen lufthavn Flesland" }),
  ).toBeVisible();
  await audit(page);
});

test("filling in the form gives the answer (as a plain GET form)", async ({ page }) => {
  await page.goto(PATH);
  await main(page).getByRole("combobox", { name: "Fra" }).selectOption("bergen-lufthavn");
  await main(page).getByRole("combobox", { name: "Til" }).selectOption("bergen-sentrum");
  await main(page).getByLabel("Dato").fill("2026-12-02");
  await main(page).getByLabel("Klokkeslett").fill("07:30");
  await submit(page, "Regn ut bompenger");
  const url = new URL(page.url());
  expect(url.searchParams.get("fra")).toBe("bergen-lufthavn");
  expect(url.searchParams.get("til")).toBe("bergen-sentrum");
  await expect(main(page).getByRole("region", { name: "Spar 186 kr med avtale" })).toBeVisible();
});

test("the English calculator is in English", async ({ page }) => {
  await page.goto(`/en${FLESLAND_BERGEN}`);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Toll calculator");
  await expect(main(page).getByRole("button", { name: "Calculate tolls" })).toBeVisible();
  await expect(
    main(page).getByRole("region", { name: "Save 186 kr with an agreement" }),
  ).toBeVisible();
  await expect(main(page).getByRole("region", { name: "Passeringer (4)" })).toHaveCount(0);
  await audit(page);
});

test("the home page teaser and the footer lead to the calculator", async ({ page }) => {
  await page.goto("/");
  const teaser = main(page).getByRole("region", { name: "Hva koster turen?" });
  await expect(teaser).toBeVisible();
  await expect(teaser.getByRole("link", { name: "Regn ut turen" })).toHaveAttribute("href", PATH);
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "Bompengekalkulator" }),
  ).toHaveAttribute("href", PATH);
  await Promise.all([
    page.waitForURL(/bompengekalkulator\?fra=bergen-lufthavn&til=bergen-sentrum/),
    teaser.getByRole("link", { name: "Bergen lufthavn Flesland – Bergen sentrum" }).click(),
  ]);
  await expect(
    main(page).getByRole("region", { name: "Bergen lufthavn Flesland – Bergen sentrum" }),
  ).toBeVisible();
});

test("the calculator talks to no one but our own server", async ({ page, baseURL }) => {
  const foreign = recordForeignHosts(page, baseURL);
  await page.goto(PATH);
  await page.goto(FLESLAND_BERGEN, { waitUntil: "networkidle" });
  await page.goto(`/en${FLESLAND_BERGEN}`, { waitUntil: "networkidle" });
  expect(foreign).toEqual([]);
});
