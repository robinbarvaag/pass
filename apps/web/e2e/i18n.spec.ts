import type { Page } from "@playwright/test";
import { audit, chooseRadio, expect, expectOneH1, submit, test } from "./support";

// The site in es, de and pl (K26/K27): localized URLs, interface strings in the page language,
// lang on every part that is in another language (WCAG 3.1.2), and axe on every step.
// The texts are AI drafts («KI-oversatt, ikke kvalitetssikret»); the tests pin the current wording.

type FlowTexts = {
  locale: "de" | "pl";
  step: (current: number, total: number) => string;
  postcode: {
    start: string;
    h1: string;
    field: string;
    submit: string;
    invalid: string;
    card: string;
    handoff: RegExp;
    leaving: string;
  };
  invoice: {
    start: string;
    h1: string;
    next: string;
    chooseOne: string;
    errorTitle: RegExp;
    card: string;
    action: RegExp;
  };
};

const FLOWS: FlowTexts[] = [
  {
    locale: "de",
    step: (current, total) => `Schritt ${current} von ${total}`,
    postcode: {
      start: "/de/mautgesellschaft-finden",
      h1: "Wo sind Sie gemeldet?",
      field: "Postleitzahl",
      submit: "Zeigen, wer Ihnen hilft",
      invalid: "Die Postleitzahl muss aus vier Ziffern bestehen, zum Beispiel 5003.",
      card: "Ferde kann Ihnen helfen",
      handoff: /^Ferde kontaktieren/,
      leaving: "Sie verlassen autopass.no und gehen zu ferde.no.",
    },
    invoice: {
      start: "/de/rechnung",
      h1: "Wer steht oben auf der Rechnung?",
      next: "Weiter",
      chooseOne: "Wählen Sie eine der Möglichkeiten.",
      errorTitle: /^Fehler: /,
      card: "Fjellinjen kann Ihnen helfen",
      action: /^Rechnung bei Fjellinjen ansehen/,
    },
  },
  {
    locale: "pl",
    step: (current, total) => `Krok ${current} z ${total}`,
    postcode: {
      start: "/pl/znajdz-operatora",
      h1: "Gdzie masz adres zameldowania?",
      field: "Kod pocztowy",
      submit: "Pokaż, kto może Ci pomóc",
      invalid: "Kod pocztowy musi mieć cztery cyfry, na przykład 5003.",
      card: "Ferde może Ci pomóc",
      handoff: /^Skontaktuj się z Ferde/,
      leaving: "Opuszczasz autopass.no i przechodzisz do ferde.no.",
    },
    invoice: {
      start: "/pl/faktura",
      h1: "Kto jest wymieniony na górze faktury?",
      next: "Dalej",
      chooseOne: "Wybierz jedną z odpowiedzi.",
      errorTitle: /^Błąd: /,
      card: "Fjellinjen może Ci pomóc",
      action: /^Zobacz fakturę w Fjellinjen/,
    },
  },
];

/** The page is in `locale`, and nothing in <main> claims to be bokmål. */
async function expectLanguage(page: Page, locale: string) {
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(page.getByRole("main").locator('[lang="nb"]')).toHaveCount(0);
}

for (const f of FLOWS) {
  test.describe(`${f.locale}: wizards`, () => {
    test("the postcode flow ends on Ferde's card", async ({ page }) => {
      await page.goto(f.postcode.start);
      await expectLanguage(page, f.locale);
      await expectOneH1(page);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(f.postcode.h1);
      await expect(page.getByRole("main").getByText(f.step(1, 2))).toBeVisible();
      const field = page.getByRole("main").getByRole("textbox", { name: f.postcode.field });
      await audit(page);

      // An error comes back in the page language too.
      await field.fill("12");
      await submit(page, f.postcode.submit);
      await expect(field).toHaveAttribute("aria-invalid", "true");
      await expect(page.getByRole("main").getByText(f.postcode.invalid)).toBeVisible();
      await expectLanguage(page, f.locale);
      await audit(page);

      await field.fill("5003");
      await submit(page, f.postcode.submit);
      expect(new URL(page.url()).pathname).toBe(f.postcode.start);
      expect(new URL(page.url()).searchParams.get("postnummer")).toBe("5003");
      await expectLanguage(page, f.locale);
      await expectOneH1(page);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(f.postcode.card);
      await expect(page.getByRole("main").getByText(new RegExp(f.step(2, 2)))).toBeVisible();
      const card = page.getByRole("region", { name: f.postcode.card });
      await expect(card.getByRole("link", { name: f.postcode.handoff })).toHaveAttribute(
        "href",
        /^https:\/\/([a-z0-9-]+\.)*ferde\.no(\/|$)/,
      );
      await expect(card.getByText(f.postcode.leaving)).toBeVisible();
      await audit(page);
    });

    test("the invoice flow ends on Fjellinjen's card", async ({ page }) => {
      await page.goto(f.invoice.start);
      await expectLanguage(page, f.locale);
      await expectOneH1(page);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(f.invoice.h1);
      await expect(page.getByRole("main").getByText(f.step(1, 2))).toBeVisible();
      await audit(page);

      await submit(page, f.invoice.next);
      await expect(page.getByRole("main").getByText(f.invoice.chooseOne)).toBeVisible();
      await expect(page).toHaveTitle(f.invoice.errorTitle);
      await expectLanguage(page, f.locale);
      await audit(page);

      await chooseRadio(page, "Fjellinjen");
      await submit(page, f.invoice.next);
      expect(new URL(page.url()).pathname).toBe(f.invoice.start);
      expect(new URL(page.url()).searchParams.get("avsender")).toBe("fjellinjen");
      await expectLanguage(page, f.locale);
      await expectOneH1(page);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(f.invoice.card);
      const card = page.getByRole("region", { name: f.invoice.card });
      await expect(card.getByRole("link", { name: f.invoice.action })).toBeVisible();
      await audit(page);
    });
  });
}

test.describe("language switcher on a task page", () => {
  /** The invoice task in each language, in the order the test walks through them. */
  const INVOICE = [
    { name: "Deutsch", lang: "de", path: "/de/rechnung", h1: "Wer steht oben auf der Rechnung?" },
    {
      name: "Polski",
      lang: "pl",
      path: "/pl/faktura",
      h1: "Kto jest wymieniony na górze faktury?",
    },
    {
      name: "Español",
      lang: "es",
      path: "/es/factura",
      h1: "¿Quién aparece en la parte superior de la factura?",
    },
    {
      name: "English",
      lang: "en",
      path: "/en/invoice",
      h1: "Whose name is at the top of the invoice?",
    },
    { name: "Norsk", lang: "nb", path: "/faktura", h1: "Hvem står øverst på fakturaen?" },
  ];

  const languages = (page: Page) =>
    page.getByRole("contentinfo").getByRole("navigation", { name: /Language$/ });

  test("every language links to the task's own URL in that language", async ({ page }) => {
    await page.goto("/faktura");
    for (const target of INVOICE) {
      await expect(languages(page).getByRole("link", { name: target.name })).toHaveAttribute(
        "href",
        target.path,
      );
    }
  });

  test("walking through the languages keeps the task", async ({ page }) => {
    await page.goto("/faktura");
    for (const target of INVOICE) {
      const link = languages(page).getByRole("link", { name: target.name });
      await expect(link).toHaveAttribute("lang", target.lang);
      await Promise.all([page.waitForURL((url) => url.pathname === target.path), link.click()]);
      await expect(page.locator("html")).toHaveAttribute("lang", target.lang);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(target.h1);
      await expect(languages(page).getByRole("link", { name: target.name })).toHaveAttribute(
        "aria-current",
        /.+/,
      );
    }
  });
});

test.describe("es: home page", () => {
  /** Interface strings from the nb home page and chrome; none may show on /es. */
  const NB_STRINGS = [
    "Hva skal du gjøre?",
    "Søk eller spør",
    "Hvem gjør hva",
    "Jeg har fått en faktura",
    "Finn ditt bompengeselskap",
    "Hopp til hovedinnhold",
    "Gjelder det deg?",
    "Slik fungerer bompenger",
    "Spar med avtale",
    "Hva koster turen?",
    "Velg språk",
    "Meny",
  ];

  /** Every text on the page that is not inside an element marked with another language. */
  async function textIn(page: Page, lang: string): Promise<string> {
    return page.evaluate((lang) => {
      // No TreeWalker filter: in the no-JS project the page cannot call back into a function.
      const out: string[] = [];
      for (const element of document.body.querySelectorAll("*")) {
        if (element.closest("script, style, template, noscript, nextjs-portal")) continue;
        if (element.closest("[lang]")?.getAttribute("lang") !== lang) continue;
        for (const node of element.childNodes) {
          const text = node.nodeType === Node.TEXT_NODE ? node.textContent?.trim() : "";
          if (text) out.push(text);
        }
      }
      return out.join("\n");
    }, lang);
  }

  test("has no bokmål interface text, only names", async ({ page }) => {
    await page.goto("/es");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Qué necesita hacer?");
    const spanish = await textIn(page, "es");
    for (const nb of NB_STRINGS) expect(spanish, nb).not.toContain(nb);
    // Bokmål letters only in names (places, companies, the government agency).
    const NAMES = /Øresund|Statens vegvesen|Bompengeselskap Nord|lufthavn|sentrum/g;
    const lines = spanish.split("\n").filter((line) => /[æøå]/i.test(line.replace(NAMES, "")));
    expect(lines).toEqual([]);
    await audit(page);
  });
});
