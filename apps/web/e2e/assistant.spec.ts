import type { Page, Route } from "@playwright/test";
import { audit, expect, expectNoAxeViolations, scriptsDisabled, test } from "./support";

// Opsjon 2, the assistant (PLAN §6.9, K42/K43). /api/assistant is mocked with page.route, so these
// tests never call a model: they check the panel, the stream handling, masking, focus and axe.

const FERDE_Q = "Jeg har fått faktura fra Ferde, hvem kontakter jeg?";
const ev = (event: unknown) => `data: ${JSON.stringify(event)}\n\n`;

const FIRST = [
  ev({ type: "text", delta: "Fakturaen kommer fra **Ferde**, så det er Ferde du kontakter [1]. " }),
  ev({
    type: "card",
    card: {
      kind: "actor",
      actorId: "ferde",
      name: "Ferde",
      color: "ferde",
      reason: "Fordi fakturaen kom fra Ferde.",
      action: {
        href: "https://www.ferde.no/",
        label: "Se fakturaen hos Ferde",
        destination: "ferde.no",
      },
      wrongCompanyHref: "/faktura",
    },
  }),
  ev({ type: "text", delta: "Uten avtale kommer fakturaen i posten [2]." }),
  ev({
    type: "sources",
    sources: [
      {
        n: 1,
        id: "task",
        title: "Jeg har fått en faktura",
        url: "/faktura",
        lang: "nb",
        kind: "task",
      },
      { n: 2, id: "page", title: "Betaling", url: "/betaling", lang: "nb", kind: "page" },
    ],
  }),
  ev({ type: "done", stopReason: "end_turn", removedContacts: 0 }),
].join("");

const SECOND = [
  ev({ type: "text", delta: "Med brikke og avtale kommer fakturaen fra utstederen din [1]." }),
  ev({
    type: "card",
    card: {
      kind: "flow",
      flowId: "faktura",
      title: "Jeg har fått en faktura",
      href: "/faktura?avtale=ja",
      prefilled: ["Brikke og avtale: ja"],
    },
  }),
  ev({
    type: "sources",
    sources: [{ n: 1, id: "page", title: "Betaling", url: "/betaling", lang: "nb", kind: "page" }],
  }),
  ev({ type: "done", stopReason: "end_turn", removedContacts: 0 }),
].join("");

type Sent = { locale: string; messages: { role: string; content: string }[] };

/** Mocks the endpoint with the given bodies, in order, and records what the page sent. */
async function mockAssistant(page: Page, bodies: string[]) {
  const sent: Sent[] = [];
  await page.route("**/api/assistant", async (route: Route) => {
    sent.push(route.request().postDataJSON() as Sent);
    const body = bodies[sent.length - 1] ?? bodies.at(-1) ?? "";
    await route.fulfill({ status: 200, headers: { "content-type": "text/event-stream" }, body });
  });
  return sent;
}

const panel = (page: Page) => page.getByRole("region", { name: "Spør assistenten" });

test.describe("with JavaScript", () => {
  test.skip(() => scriptsDisabled(), "The assistant needs JavaScript");

  test("a question from the search field starts the assistant, with a follow-up in context", async ({
    page,
  }) => {
    const sent = await mockAssistant(page, [FIRST, SECOND]);
    await page.goto(`/sok?q=${encodeURIComponent(FERDE_Q)}`);

    // The deterministic results stay first; the panel is under them, with a link down to it.
    await expect(page.getByText(/treff for/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Se svaret fra assistenten" })).toHaveAttribute(
      "href",
      "#assistent",
    );
    const region = panel(page);
    await expect(
      region.getByText("Svar laget med KI. Sjekk viktige ting hos selskapet."),
    ).toBeVisible();

    const card = region.getByRole("article", { name: "Ferde" });
    await expect(card).toBeVisible();
    await expect(card.getByRole("link", { name: /Se fakturaen hos Ferde/ })).toHaveAttribute(
      "href",
      "https://www.ferde.no/",
    );
    await expect(
      region.getByRole("link", { name: "Kilde 1: Jeg har fått en faktura" }),
    ).toHaveAttribute("href", "/faktura");
    await expect(region.getByRole("status")).toHaveText("Svar klart, med ett handlingskort.");
    expect(sent[0]).toEqual({ locale: "nb", messages: [{ role: "user", content: FERDE_Q }] });

    const input = region.getByRole("textbox", { name: "Still et oppfølgingsspørsmål" });
    await input.fill("Hva om jeg har brikke?");
    await input.press("Enter");
    await expect(region.getByRole("article", { name: "Jeg har fått en faktura" })).toBeVisible();
    await expect(input).toBeFocused();
    await expect(region.getByRole("list", { name: "Samtalen" }).locator(":scope > li")).toHaveCount(
      2,
    );

    // The follow-up carries the first question and answer as context.
    expect(sent[1]?.messages.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
    expect(sent[1]?.messages[0]?.content).toBe(FERDE_Q);
    expect(sent[1]?.messages[1]?.content).toContain("Fakturaen kommer fra **Ferde**");

    await expectNoAxeViolations(page);
    await audit(page);

    // «Ny samtale» clears the conversation, also from sessionStorage.
    await region.getByRole("button", { name: "Ny samtale" }).click();
    await expect(region.getByRole("list", { name: "Samtalen" })).toHaveCount(0);
    expect(await page.evaluate(() => sessionStorage.getItem("autopass-assistant"))).toBeNull();
  });

  test("personal data is masked before it leaves the browser, and the user is told", async ({
    page,
  }) => {
    const sent = await mockAssistant(page, [
      ev({ type: "text", delta: "Jeg kan ikke se fakturaer eller saker." }) +
        ev({ type: "done", stopReason: "end_turn", removedContacts: 0 }),
    ]);
    await page.goto("/sok?q=brikke");
    const region = panel(page);
    await expect(
      region.getByText(/Ikke skriv personopplysninger, som fødselsnummer/),
    ).toBeVisible();
    const input = region.getByRole("textbox", { name: "Hva vil du spørre om?" });
    // A keyword search does not start the assistant; the field is filled in instead.
    await expect(input).toHaveValue("brikke");
    expect(sent).toHaveLength(0);

    await input.fill("Bilen min EL 12345 fikk faktura, ring 912 34 567");
    await input.press("Enter");
    await expect(
      region.getByText("Vi fjernet 2 personopplysninger før spørsmålet ble sendt."),
    ).toBeVisible();
    const content = sent[0]?.messages[0]?.content ?? "";
    expect(content).not.toContain("12345");
    expect(content).not.toContain("912 34 567");
    expect(content).toContain("[registreringsnummer]");
    await expect(region.getByRole("heading", { name: /\[telefonnummer\]/ })).toBeVisible();
  });

  test("an empty question is refused and an error is shown without losing the results", async ({
    page,
  }) => {
    await page.route("**/api/assistant", (route) =>
      route.fulfill({
        status: 429,
        json: { error: "Mange spør akkurat nå. Vent litt og prøv igjen." },
      }),
    );
    await page.goto("/sok?q=faktura");
    const region = panel(page);
    const input = region.getByRole("textbox");
    await input.fill("");
    await input.press("Enter");
    await expect(region.getByText("Skriv et spørsmål først.")).toBeVisible();
    await input.fill("Hva er rushtid?");
    await input.press("Enter");
    await expect(
      region
        .getByRole("list", { name: "Samtalen" })
        .getByText("Mange spør akkurat nå. Vent litt og prøv igjen."),
    ).toBeVisible();
    await expect(region.getByRole("status")).toHaveText(
      "Mange spør akkurat nå. Vent litt og prøv igjen.",
    );
    await expect(page.getByRole("region", { name: "Oppgaver" })).toBeVisible();
  });

  test("reflows at 320 px", async ({ page }) => {
    await mockAssistant(page, [FIRST]);
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`/sok?q=${encodeURIComponent(FERDE_Q)}`);
    await expect(panel(page).getByRole("article", { name: "Ferde" })).toBeVisible();
    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
  });
});

test("without JavaScript the panel says it needs it, and the results remain", async ({ page }) => {
  test.skip(!scriptsDisabled(), "Only in the no-JS project");
  await page.goto(`/sok?q=${encodeURIComponent(FERDE_Q)}`);
  const region = panel(page);
  await expect(region.getByText(/Assistenten trenger JavaScript/)).toBeVisible();
  await expect(region.getByRole("textbox")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Oppgaver" })).toBeVisible();
  await audit(page);
});
