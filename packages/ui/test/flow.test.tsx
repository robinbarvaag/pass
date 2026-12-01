import { render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  AnswerSummary,
  DutyRightPair,
  EligibilityChecklist,
  FlowShell,
  type InvoiceSender,
  InvoiceSenderPicker,
  OutcomeHeader,
  PostcodeResult,
  RuleItem,
  ShortAnswer,
} from "../src/flow";
import { QuestionStep } from "../src/patterns/question-step";
import { expectNoAxeViolations } from "./a11y";

function parse(html: string) {
  return new DOMParser().parseFromString(html, "text/html");
}

describe("FlowShell", () => {
  it("orders back link, signal steps, h1, content and the privacy note", async () => {
    const { container } = render(
      <FlowShell
        title="Hvor er du folkeregistrert?"
        intro="Fritak søkes hos bompengeselskapet der du bor."
        step={{ current: 1, total: 2, title: "Finn ditt bompengeselskap" }}
        backHref="/fritak"
        aside={<p>Vi lagrer ikke postnummeret ditt.</p>}
      >
        <p>Skjema</p>
      </FlowShell>,
    );
    expect(screen.getByRole("link", { name: "Tilbake" }).getAttribute("href")).toBe("/fritak");
    expect(screen.getByText("Steg 1 av 2")).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 1, name: "Hvor er du folkeregistrert?" }),
    ).toBeTruthy();
    const text = container.textContent ?? "";
    expect(text.indexOf("Skjema")).toBeLessThan(text.indexOf("Vi lagrer ikke"));
    await expectNoAxeViolations(container);
  });

  it("leaves out what it is not given and takes a custom back label", () => {
    render(
      <FlowShell backHref="/" labels={{ back: "Endre postnummer (5003)" }}>
        <p>Innhold</p>
      </FlowShell>,
    );
    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.getByRole("link", { name: "Endre postnummer (5003)" })).toBeTruthy();
  });
});

describe("PostcodeResult", () => {
  it("shows the place and municipality with a change link that names what it changes", async () => {
    const { container } = render(
      <PostcodeResult
        status="found"
        postcode="0150"
        place="Oslo"
        municipality="Oslo kommune"
        changeHref="/fritak/postnummer"
      />,
    );
    expect(screen.getByText("Treff")).toBeTruthy();
    expect(screen.getByText("0150 Oslo, Oslo kommune")).toBeTruthy();
    const change = screen.getByRole("link", { name: "Endre postnummer" });
    expect(change.getAttribute("href")).toBe("/fritak/postnummer");
    expect(container.firstElementChild?.getAttribute("data-color")).toBe("success");
    expect(screen.queryByRole("status")).toBeNull();
    await expectNoAxeViolations(container);
  });

  it.each([
    ["unknown", "1234", "Ukjent postnummer", /Vi fant ikke 1234/],
    ["po-box", "0101", "Postboks", /0101 er et postboksnummer/],
    ["svalbard", "9170", "Svalbard", /ingen bomstasjoner på Svalbard/],
    ["invalid", "12a", "Ikke et postnummer", /«12a» er ikke et postnummer/],
  ] as const)("says %s in words, not only colour", async (status, postcode, label, message) => {
    const { container } = render(
      <PostcodeResult
        status={status}
        postcode={postcode}
        changeHref="/x"
        alternativeHref="/kommuner"
        live
      />,
    );
    const box = screen.getByRole("status");
    expect(within(box).getByText(label)).toBeTruthy();
    expect(within(box).getByText(message)).toBeTruthy();
    expect(
      within(box).getByRole("link", { name: "Velg kommune i en liste i stedet" }),
    ).toBeTruthy();
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    await expectNoAxeViolations(container);
  });
});

const senders: InvoiceSender[] = [
  { id: "fjellinjen", name: "Fjellinjen", kind: "bps", logo: "/brand/bps/fjellinjen.png" },
  { id: "ferde", name: "Ferde", kind: "bps", logo: "/brand/bps/ferde.png" },
  { id: "flyt", name: "Flyt", kind: "issuer" },
  { id: "epass24", name: "Epass24", kind: "foreign" },
];

describe("InvoiceSenderPicker", () => {
  it("is a GET form with the question as h1 legend and grouped senders", async () => {
    const { container } = render(
      <InvoiceSenderPicker senders={senders} action="/faktura" carry={{ oppgave: "faktura" }} />,
    );
    const form = container.querySelector("form");
    expect(form?.getAttribute("method")).toBe("get");
    expect(form?.getAttribute("action")).toBe("/faktura");
    expect(container.querySelector<HTMLInputElement>('input[name="oppgave"]')?.value).toBe(
      "faktura",
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Hvem står som avsender på fakturaen?" }),
    ).toBeTruthy();
    const bps = screen.getByRole("group", { name: "Bompengeselskap" });
    expect(within(bps).getAllByRole("radio")).toHaveLength(2);
    expect(within(bps).getByRole("radio", { name: "Fjellinjen" })).toBeTruthy();
    const issuers = screen.getByRole("group", { name: "Utsteder (du har brikkeavtale)" });
    expect(within(issuers).getByRole("radio", { name: "Flyt" })).toBeTruthy();
    const other = screen.getByRole("group", { name: "Annet" });
    expect(
      within(other)
        .getAllByRole<HTMLInputElement>("radio")
        .map((r) => r.value),
    ).toEqual(["epass24", "vet-ikke"]);
    expect(screen.getByRole("button", { name: "Neste" }).getAttribute("type")).toBe("submit");
    await expectNoAxeViolations(container);
  });

  it("wires every radio label in server HTML and keeps the previous choice", () => {
    const doc = parse(
      renderToString(
        <InvoiceSenderPicker
          senders={senders}
          action="/faktura"
          defaultValue="ferde"
          error="Velg hvem som sendte fakturaen."
        />,
      ),
    );
    const radios = [...doc.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    expect(radios).toHaveLength(5);
    for (const radio of radios) {
      expect(radio.id).not.toBe("");
      expect(doc.querySelector(`label[for="${radio.id}"]`)).toBeTruthy();
    }
    expect(doc.querySelector('input[value="ferde"]')?.hasAttribute("checked")).toBe(true);
    const fieldset = doc.querySelector("fieldset");
    expect(fieldset?.getAttribute("aria-invalid")).toBe("true");
    const described = (fieldset?.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => doc.getElementById(id)?.textContent)
      .join(" ");
    expect(described).toContain("Velg hvem som sendte fakturaen.");
  });

  it("uses h2 when the page already has an h1", () => {
    render(<InvoiceSenderPicker senders={senders} action="/f" headingLevel={2} />);
    expect(screen.getByRole("heading", { level: 2 })).toBeTruthy();
  });
});

const parkering = {
  id: "parkering",
  label: "Har du parkeringstillatelse for forflytningshemmede?",
  hint: "Kortet du har fått fra kommunen. Det må gjelde i minst to år.",
};
const avtale = { id: "avtale", label: "Har du avtale med en AutoPASS-utsteder?" };
const conditions = [parkering, avtale];

describe("EligibilityChecklist", () => {
  it("lists what must be in place, with status in words", async () => {
    const { container } = render(
      <EligibilityChecklist
        conditions={[
          { ...parkering, met: true },
          { ...avtale, met: false },
          { id: "navn", label: "Tillatelsen og avtalen står i samme navn" },
        ]}
      />,
    );
    const section = screen.getByRole("region", { name: "Dette må være på plass" });
    const items = within(section).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    const status = items.map((li) => li.querySelector(".ds-tag")?.textContent ?? null);
    expect(status).toEqual(["Oppfylt", "Ikke oppfylt", null]);
    await expectNoAxeViolations(container);
  });

  it("asks one yes/no question per condition in a GET form", async () => {
    const { container } = render(
      <EligibilityChecklist
        variant="form"
        title="Kan du få fritak?"
        headingLevel={1}
        conditions={conditions}
        action="/fritak/sjekk"
        carry={{ postnr: "5003" }}
        values={{ parkering: "ja" }}
      />,
    );
    expect(container.querySelector("form")?.getAttribute("method")).toBe("get");
    expect(screen.getByRole("heading", { level: 1, name: "Kan du få fritak?" })).toBeTruthy();
    const q = screen.getByRole("group", { name: parkering.label });
    expect(within(q).getByRole<HTMLInputElement>("radio", { name: "Ja" }).checked).toBe(true);
    expect(within(q).getByRole<HTMLInputElement>("radio", { name: "Ja" }).name).toBe("parkering");
    expect(screen.getByRole("button", { name: "Sjekk om du kan få fritak" })).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("summarises errors with links to the first answer of each question", () => {
    const { container } = render(
      <EligibilityChecklist
        variant="form"
        conditions={conditions}
        action="/x"
        errors={{ avtale: "Svar ja eller nei på om du har avtale." }}
      />,
    );
    const link = screen.getByRole("link", { name: "Svar ja eller nei på om du har avtale." });
    const target = document.getElementById(link.getAttribute("href")?.slice(1) ?? "");
    expect(container.contains(target)).toBe(true);
    expect((target as HTMLInputElement | null)?.value).toBe("ja");
    const group = screen.getByRole("group", { name: avtale.label });
    expect(group.getAttribute("aria-invalid")).toBe("true");
  });
});

describe("AnswerSummary", () => {
  it("is a description list with change links that name their question", async () => {
    const { container } = render(
      <AnswerSummary
        answers={[
          { question: "Hva gjelder det?", answer: "Fritak for forflytningshemmede" },
          { question: "Postnummer", answer: "5003 Bergen", changeHref: "/fritak?steg=postnr" },
        ]}
      />,
    );
    expect(screen.getByRole("region", { name: "Dine svar" })).toBeTruthy();
    expect(container.querySelectorAll("dt")).toHaveLength(2);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]?.textContent).toBe("Endre: Postnummer");
    expect(links[0]?.getAttribute("href")).toBe("/fritak?steg=postnr");
    await expectNoAxeViolations(container);
  });
});

describe("OutcomeHeader and ShortAnswer", () => {
  it("puts the conclusion in the h1 and the short answer right under it", async () => {
    const { container } = render(
      <OutcomeHeader
        eyebrow="Svar · fritak"
        title="Ferde behandler søknaden din"
        signal={{ current: 2, total: 2, done: true, title: "Vi har funnet riktig selskap" }}
        backHref="/fritak?steg=postnr"
        backLabel="Endre postnummer (5003)"
      >
        <ShortAnswer>Du søker fritak hos Ferde fordi du bor i Bergen.</ShortAnswer>
      </OutcomeHeader>,
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Ferde behandler søknaden din" }),
    ).toBeTruthy();
    expect(screen.getByText("Full signal")).toBeTruthy();
    expect(screen.getByText("Kort svar")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Endre postnummer (5003)" })).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("warns when the short answer is longer than 300 characters", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<ShortAnswer>{"a".repeat(301)}</ShortAnswer>);
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });
});

describe("DutyRightPair and RuleItem", () => {
  it("pairs duties and rights under their own headings", async () => {
    const { container } = render(
      <DutyRightPair
        duties={[
          {
            title: "Søk hos bompengeselskapet der du bor",
            children: "Ferde behandler søknader for Bypakke Bergen.",
          },
        ]}
        rights={[
          {
            title: "Fri passering i bomringen",
            children: "Med fritak passerer du gratis i Bypakke Bergen.",
            source: {
              href: "https://lovdata.no/dokument/SF/forskrift/2016-03-18-264",
              label: "Lovdata",
            },
            lastReviewed: "2026-12-01",
          },
        ]}
      />,
    );
    const duty = screen.getByRole("region", { name: "Dette må du gjøre" });
    const right = screen.getByRole("region", { name: "Dette har du rett til" });
    expect(within(duty).getByText("Plikt")).toBeTruthy();
    expect(within(right).getByText("Rettighet")).toBeTruthy();
    expect(
      within(right).getByRole("heading", { level: 3, name: "Fri passering i bomringen" }),
    ).toBeTruthy();
    expect(within(right).getByRole("link", { name: "Lovdata" })).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("formats «Sist kontrollert» as a readable date with a machine-readable time", () => {
    const { container } = render(<RuleItem title="Regel" lastReviewed="2026-12-01" />);
    const time = container.querySelector("time");
    expect(time?.getAttribute("datetime")).toBe("2026-12-01");
    expect(time?.textContent).toBe("1. desember 2026");
    expect(container.textContent).toContain("Sist kontrollert");
  });
});

describe("QuestionStep without JavaScript", () => {
  it("ties each radio to its label and description in server HTML", () => {
    const doc = parse(
      renderToString(
        <QuestionStep
          name="avtale"
          question="Har du avtale?"
          hint="Se på fakturaen."
          options={[
            { value: "ja", label: "Ja" },
            { value: "vet-ikke", label: "Vet ikke", description: "Se etter en utsteder øverst." },
          ]}
          action="/x"
        />,
      ),
    );
    const radio = doc.querySelector<HTMLInputElement>('input[value="vet-ikke"]');
    expect(doc.querySelector(`label[for="${radio?.id}"]`)?.textContent).toBe("Vet ikke");
    expect(doc.getElementById(radio?.getAttribute("aria-describedby") ?? "")?.textContent).toBe(
      "Se etter en utsteder øverst.",
    );
    const fieldset = doc.querySelector("fieldset");
    expect(doc.getElementById(fieldset?.getAttribute("aria-describedby") ?? "")?.textContent).toBe(
      "Se på fakturaen.",
    );
  });
});
