import type { Page } from "@playwright/test";
import { audit, expect, expectOneH1, stepSignal, submit, test } from "./support";

// J2 vei A «Finn ditt bompengeselskap» (PLAN §6.6): postcode → Ditt kort, as GET forms that work
// without JavaScript. Runs in every project, the no-JS one included.
const START = "/finn-bompengeselskap";
const ERROR_INVALID = "Postnummeret må være fire siffer, for eksempel 5003.";

function postcodeField(page: Page) {
  return page.getByRole("main").getByRole("textbox", { name: "Postnummer" });
}

async function enterPostcode(page: Page, value: string) {
  await postcodeField(page).fill(value);
  await submit(page, "Vis hvem som hjelper deg");
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The server sets aria-invalid and points aria-describedby at the error text (PLAN §8.4). The
 * description also holds the hint; Designsystemet's field script may reorder the two.
 */
async function expectFieldError(page: Page, message: string | RegExp) {
  const field = postcodeField(page);
  await expect(field).toHaveAttribute("aria-invalid", "true");
  const pattern = typeof message === "string" ? new RegExp(escapeRegExp(message)) : message;
  await expect(field).toHaveAccessibleDescription(pattern);
  await expect(field).toHaveAccessibleDescription(/Fire siffer, for eksempel 5003\./);
  await expect(page.getByRole("main").getByText(message)).toBeVisible();
  await expect(page).toHaveTitle(/^Feil: /);
}

test("5003 from the home page ends on Ferde's card", async ({ page }) => {
  await page.goto("/");
  await Promise.all([
    page.waitForURL(`**${START}`),
    page
      .getByRole("main")
      .getByRole("link", { name: /Finn ditt bompengeselskap/ })
      .click(),
  ]);
  await expectOneH1(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hvor er du folkeregistrert?");
  const field = postcodeField(page);
  await expect(field).toHaveAttribute("inputmode", "numeric");
  await expect(field).toHaveAttribute("autocomplete", "postal-code");
  await expect(field).toHaveAttribute("maxlength", "4");
  await expect(field).not.toHaveAttribute("aria-invalid", "true");
  // No postcode at hand: the map of the toll companies' regions (Postnr.dc.html).
  await expect(
    page.getByRole("main").getByRole("link", { name: /^Vet du ikke postnummeret\?/ }),
  ).toHaveAttribute("href", "/bompengeselskap-kart");
  await audit(page);

  await enterPostcode(page, "5003");
  expect(new URL(page.url()).searchParams.get("postnummer")).toBe("5003");
  await expectOneH1(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ferde kan hjelpe deg");
  await expect(page.getByRole("main").getByText(/Full signal/)).toBeVisible();
  expect(await stepSignal(page)).toEqual({ current: 2, total: 2 });

  // Ditt kort carries the page's h1 (Kort.dc.html); the logo names the company in the band.
  const card = page.getByRole("region", { name: "Ferde kan hjelpe deg" });
  await expect(card.getByRole("heading", { name: "Ferde kan hjelpe deg", level: 1 })).toBeVisible();
  await expect(card.getByRole("img", { name: /Ferde/ })).toBeVisible();
  await expect(card.getByText(/Bergen kommune/)).toBeVisible();

  // The handoff: one external link in the same tab, announced by HandoffNotice (P8).
  const handoff = card.getByRole("link", { name: /Ferde/ });
  await expect(handoff).toHaveCount(1);
  const href = await handoff.getAttribute("href");
  expect(href).toMatch(/^https:\/\/([a-z0-9-]+\.)*ferde\.no(\/|$)/);
  const targetAttr = await handoff.getAttribute("target");
  const rel = (await handoff.getAttribute("rel")) ?? "";
  // No surprise new window (WCAG 3.2.5 G201); if one is ever added it must not leak window.opener.
  expect(targetAttr === null || targetAttr === "_self" || /noopener/.test(rel)).toBe(true);
  expect(targetAttr).not.toBe("_blank");
  await expect(card.getByText("Du forlater autopass.no og går til ferde.no.")).toBeVisible();

  // A contact card, not a fritak card: no fritak button, requirements or agreement upsell.
  await expect(handoff).toHaveAccessibleName(/^Kontakt Ferde/);
  await expect(card.getByText("Ferde er bompengeselskapet der du bor.")).toBeVisible();
  await expect(page.getByRole("main").getByText(/Søk fritak/)).toHaveCount(0);
  await expect(card.getByRole("heading", { name: "Dette trenger du" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Har du ikke avtale ennå?" })).toHaveCount(0);

  // «Dine svar» repeats the answer in words, with a way back to change it.
  const answers = page.getByRole("region", { name: "Dine svar" });
  await expect(answers.getByText("5003 Bergen")).toBeVisible();
  await expect(answers.getByRole("link", { name: /^Endre\W+Postnummer$/ })).toHaveAttribute(
    "href",
    START,
  );

  // «Feil selskap?» and the back link both lead back to the postcode step.
  await expect(card.getByRole("link", { name: "Feil selskap?" })).toHaveAttribute("href", START);
  await expect(
    page.getByRole("main").getByRole("link", { name: "Endre postnummer (5003)" }),
  ).toBeVisible();
  await audit(page);
});

test("Svalbard (9171) gets its own outcome, not a company", async ({ page }) => {
  await page.goto(START);
  await enterPostcode(page, "9171");
  await expectOneH1(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Svalbard har ikke bompenger");
  await expect(
    page.getByRole("main").getByRole("link", { name: "Prøv et annet postnummer" }),
  ).toBeVisible();
  await audit(page);
});

test("a PO box postcode asks for the home postcode", async ({ page }) => {
  await page.goto(START);
  await enterPostcode(page, "1301");
  await expectFieldError(page, "1301 er et postboksnummer. Skriv postnummeret der du bor.");
  await expect(postcodeField(page)).toHaveValue("1301");
  await audit(page);
});

test("an unknown postcode says so", async ({ page }) => {
  await page.goto(START);
  await enterPostcode(page, "0000");
  await expectFieldError(page, /Vi fant ikke postnummeret 0000/);
  await audit(page);
});

test("«12» is not a postcode", async ({ page }) => {
  await page.goto(START);
  await enterPostcode(page, "12");
  await expectFieldError(page, ERROR_INVALID);
  await expect(postcodeField(page)).toHaveValue("12");
  await audit(page);
});

test("an empty submit shows an error instead of reloading silently", async ({ page }) => {
  await page.goto(START);
  await enterPostcode(page, "");
  await expectFieldError(page, ERROR_INVALID);
  await audit(page);

  // Correcting the error completes the flow.
  await enterPostcode(page, "5003");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ferde kan hjelpe deg");
  await expect(page).not.toHaveTitle(/^Feil: /);
});

test("the postcode in the URL is shareable (?postnummer=)", async ({ page }) => {
  await page.goto(`${START}?postnummer=5003`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ferde kan hjelpe deg");
});
