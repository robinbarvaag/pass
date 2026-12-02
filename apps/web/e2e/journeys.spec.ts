import type { Page } from "@playwright/test";
import { audit, chooseRadio, expect, expectOneH1, stepSignal, submit, test } from "./support";

// Key journeys (PLAN §6.5) as GET-form wizards. Every step is audited.

async function expectCard(page: Page, name: string) {
  await expectOneH1(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`${name} kan hjelpe deg`);
  // The card carries the page's h1 (Kort.dc.html).
  const card = page.getByRole("region", { name: `${name} kan hjelpe deg` });
  await expect(card.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(card.getByText(/^Du forlater autopass\.no og går til /)).toBeVisible();
  const signal = await stepSignal(page);
  expect(signal.current).toBe(signal.total);
  return signal;
}

test.describe("J1 «Jeg har fått en faktura»", () => {
  test("picking Fjellinjen as the sender gives Fjellinjen's card in 2 steps", async ({ page }) => {
    await page.goto("/faktura");
    await expectOneH1(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Hvem står øverst på fakturaen?",
    );
    expect(await stepSignal(page)).toEqual({ current: 1, total: 2 });
    await audit(page);

    await chooseRadio(page, "Fjellinjen");
    await submit(page);
    expect(new URL(page.url()).searchParams.get("avsender")).toBe("fjellinjen");
    expect(await expectCard(page, "Fjellinjen")).toEqual({ current: 2, total: 2 });
    await audit(page);
  });

  test("«Neste» without a choice says what is missing", async ({ page }) => {
    await page.goto("/faktura");
    await submit(page);
    await expect(page.getByRole("main").getByText("Velg ett av alternativene.")).toBeVisible();
    await expect(page).toHaveTitle(/^Feil: /);
    await audit(page);
  });
});

test.describe("J8 «Hvem skal jeg kontakte?»", () => {
  test("with an agreement: Ja → Flyt → card, 3 steps", async ({ page }) => {
    await page.goto("/");
    await Promise.all([
      page.waitForURL("**/kontakt"),
      page
        .getByRole("main")
        .getByRole("link", { name: /Hvem skal jeg kontakte\?/ })
        .first()
        .click(),
    ]);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Har du avtale med en brikkeutsteder?",
    );
    await audit(page);

    await chooseRadio(page, "Ja");
    await submit(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hvem har du avtale med?");
    await audit(page);

    await chooseRadio(page, "Flyt");
    await submit(page);
    const signal = await expectCard(page, "Flyt");
    expect(signal.total).toBeLessThanOrEqual(3);
    await audit(page);
  });

  test("foreign vehicle without an agreement: Nei → I utlandet → Epass24", async ({ page }) => {
    await page.goto("/kontakt");
    await chooseRadio(page, "Nei");
    await submit(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Hvor er kjøretøyet registrert?",
    );
    await audit(page);

    await chooseRadio(page, "I utlandet");
    await submit(page);
    const signal = await expectCard(page, "Epass24");
    expect(signal.total).toBeLessThanOrEqual(3);
    await audit(page);
  });

  test("Norwegian vehicle without an agreement reaches a card after three answers", async ({
    page,
  }) => {
    // PLAN §6.5: Avtale? → norsk/utenlandsk? → hva gjelder det? → Aktørkort (≤3 questions).
    await page.goto("/kontakt");
    await chooseRadio(page, "Nei");
    await submit(page);
    await chooseRadio(page, "I Norge");
    await submit(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Hvem står øverst på fakturaen?",
    );
    await audit(page);
    await chooseRadio(page, "Fjellinjen");
    await submit(page);
    const signal = await expectCard(page, "Fjellinjen");
    // The card is the step after the third answer.
    expect(signal.current - 1).toBeLessThanOrEqual(3);
  });
});

test.describe("J2 vei B «Søk fritak»", () => {
  test("the first step asks for the kind of exemption", async ({ page }) => {
    await page.goto("/fritak");
    await expectOneH1(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Hva slags fritak gjelder det?",
    );
    expect(await stepSignal(page)).toEqual({ current: 1, total: 3 });
    await expect(page.getByRole("main").getByRole("radio")).not.toHaveCount(0);
    await audit(page);

    await chooseRadio(page, "Forflytningshemmede");
    await submit(page);
    // Only the residence-based exemption continues to the postcode step (§6.6 B).
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hvor er du folkeregistrert?");
    expect((await stepSignal(page)).current).toBe(2);
    await audit(page);
  });

  test("«Neste» without a choice marks the question as invalid", async ({ page }) => {
    await page.goto("/fritak");
    await submit(page);
    await expect(page.getByRole("main").getByText("Velg ett av alternativene.")).toBeVisible();
    await expect(page).toHaveTitle(/^Feil: /);
    await audit(page);
  });
});
