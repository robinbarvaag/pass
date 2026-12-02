import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AnswerText, AssistantPanel, type AssistantTurnView } from "../src/assistant";
import { expectNoAxeViolations } from "./a11y";

const done: AssistantTurnView = {
  id: "t1",
  question: "Jeg har fått faktura fra Ferde, hvem kontakter jeg?",
  answer:
    "Kontakt **Ferde** om fakturaen [1]. Uten avtale kommer fakturaen fra den som eier bomstasjonen [2].\n\n- Se [Betaling](/betaling)\n- Ring kortet under",
  cards: [
    {
      kind: "actor",
      name: "Ferde",
      color: "ferde",
      reason: "Fordi fakturaen kom fra Ferde.",
      action: {
        href: "https://www.ferde.no/faktura",
        label: "Se fakturaen hos Ferde",
        destination: "ferde.no",
      },
      phone: "51 00 00 00",
      wrongCompanyHref: "/faktura",
    },
    {
      kind: "flow",
      title: "Jeg har fått en faktura",
      href: "/faktura?avsender=ferde",
      prefilled: ["Fakturaen kom fra: Ferde"],
    },
    {
      kind: "toll",
      from: "Hamar",
      to: "Lillehammer",
      trip: "Personbil, bensin/diesel, 2. desember kl. 07.30",
      withAgreement: 80,
      withoutAgreement: 100,
      savings: 20,
      passages: 2,
      incomplete: false,
      href: "/bompengekalkulator?fra=hamar&til=lillehammer#resultat",
    },
  ],
  sources: [
    { n: 1, title: "Jeg har fått en faktura", url: "/faktura", lang: "nb" },
    { n: 2, title: "Betaling", url: "/betaling", lang: "nb" },
  ],
  status: "done",
  masked: 1,
};

function panel(overrides: Partial<Parameters<typeof AssistantPanel>[0]> = {}) {
  return (
    <AssistantPanel
      turns={[]}
      interactive
      busy={false}
      value=""
      onValueChange={() => {}}
      onAsk={() => {}}
      onStop={() => {}}
      onReset={() => {}}
      announcement=""
      lang="nb"
      {...overrides}
    />
  );
}

describe("AssistantPanel", () => {
  it("is a named section, marked as AI, with the privacy note before the first question", async () => {
    const { container } = render(panel());
    const section = screen.getByRole("region", { name: "Spør assistenten" });
    expect(
      within(section).getByText("Svar laget med KI. Sjekk viktige ting hos selskapet."),
    ).toBeTruthy();
    expect(
      within(section).getByText(/Ikke skriv personopplysninger, som fødselsnummer/),
    ).toBeTruthy();
    expect(within(section).getByRole("textbox", { name: "Hva vil du spørre om?" })).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("shows the conversation as an ordered list with cards and cited sources", async () => {
    const { container } = render(panel({ turns: [done], announcement: "Svar klart." }));
    const log = screen.getByRole("list", { name: "Samtalen" });
    expect(log.tagName).toBe("OL");
    expect(
      screen.getByRole("heading", { level: 3, name: /^Du spurte:s*Jeg har fått faktura/ }),
    ).toBeTruthy();
    expect(
      screen.getByText("Vi fjernet én personopplysning før spørsmålet ble sendt."),
    ).toBeTruthy();
    // Cards: the company card, the wizard card and the toll estimate, each an article with a heading.
    const cards = screen.getByRole("list", { name: "Det du kan gjøre nå" });
    expect(within(cards).getAllByRole("article")).toHaveLength(3);
    expect(
      within(cards)
        .getByRole("link", { name: /Se fakturaen hos Ferde/ })
        .getAttribute("href"),
    ).toBe("https://www.ferde.no/faktura");
    expect(
      within(cards)
        .getByRole("link", { name: /Start veiviseren/ })
        .getAttribute("href"),
    ).toBe("/faktura?avsender=ferde");
    expect(within(cards).getByText("80 kr")).toBeTruthy();
    expect(within(cards).getByText(/Uten avtale: 100 kr/)).toBeTruthy();
    // Citations link to the source, with an accessible name.
    expect(
      screen.getByRole("link", { name: "Kilde 1: Jeg har fått en faktura" }).getAttribute("href"),
    ).toBe("/faktura");
    expect(screen.getByRole("heading", { name: "Kilder" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Svar klart.");
    expect(screen.getByRole("textbox", { name: "Still et oppfølgingsspørsmål" })).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("asks on Enter, refuses an empty question and keeps focus in the field", async () => {
    const onAsk = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(panel({ onAsk }));
    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.keyboard("{Enter}");
    expect(onAsk).not.toHaveBeenCalled();
    expect(screen.getByText("Skriv et spørsmål først.")).toBeTruthy();
    expect(input.getAttribute("aria-invalid")).toBe("true");
    rerender(panel({ onAsk, value: "Hva om jeg har brikke?" }));
    await user.keyboard("{Enter}");
    expect(onAsk).toHaveBeenCalledWith("Hva om jeg har brikke?");
    expect(document.activeElement).toBe(input);
  });

  it("offers Stopp while an answer streams, and Escape stops it", async () => {
    const onStop = vi.fn();
    const user = userEvent.setup();
    render(
      panel({
        busy: true,
        onStop,
        turns: [{ ...done, answer: "", cards: [], sources: [], status: "streaming", masked: 0 }],
      }),
    );
    expect(screen.getByText("Assistenten svarer …")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Stopp" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Spør" })).toBeNull();
    // The answer is busy, so screen readers wait for it instead of reading every token.
    expect(document.querySelector("[aria-busy=true]")).toBeTruthy();
    await user.click(screen.getByRole("textbox"));
    await user.keyboard("{Escape}");
    expect(onStop).toHaveBeenCalled();
  });

  it("renders without the field on the server, with a no-JavaScript message", () => {
    const html = renderToString(panel({ interactive: false }));
    expect(html).toContain("<noscript>");
    expect(html).toContain("Assistenten trenger JavaScript");
    expect(html).not.toContain("<input");
  });

  it("starts a new conversation", async () => {
    const onReset = vi.fn();
    const user = userEvent.setup();
    render(panel({ turns: [done], onReset }));
    await user.click(screen.getByRole("button", { name: "Ny samtale" }));
    expect(onReset).toHaveBeenCalled();
  });
});

describe("AnswerText", () => {
  const label = (n: number, title: string) => `Kilde ${n}: ${title}`;

  it("renders paragraphs, lists, bold and safe links only", () => {
    render(
      <AnswerText
        text={
          "Først **dette**.\n\n1. Én\n2. To\n\nSe [siden](/faktura) og [ikke denne](javascript:alert(1))."
        }
        sources={[]}
        sourceLabel={label}
      />,
    );
    expect(screen.getByText("dette").tagName).toBe("STRONG");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "siden" }).getAttribute("href")).toBe("/faktura");
    expect(screen.queryByRole("link", { name: "ikke denne" })).toBeNull();
    expect(screen.getByText(/ikke denne/)).toBeTruthy();
  });

  it("keeps citations as text until the sources arrive, then links them", () => {
    const { rerender } = render(
      <AnswerText text="Svar [1, 2]." sources={[]} sourceLabel={label} />,
    );
    expect(screen.getByText("[1, 2]")).toBeTruthy();
    rerender(
      <AnswerText
        text="Svar [1, 2]."
        lang="en"
        sources={[
          { n: 1, title: "Faktura", url: "/faktura", lang: "nb" },
          { n: 2, title: "Invoice", url: "/en/invoice", lang: "en" },
        ]}
        sourceLabel={label}
      />,
    );
    const first = screen.getByRole("link", { name: "Kilde 1: Faktura" });
    expect(first.getAttribute("hreflang")).toBe("nb");
    expect(
      screen.getByRole("link", { name: "Kilde 2: Invoice" }).getAttribute("hreflang"),
    ).toBeNull();
  });
});
