import { render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ActorCard, OfficialBar, PostcodeField, QuestionStep, SignalSteps, TaskGrid } from "../src";
import { expectNoAxeViolations } from "./a11y";

describe("ActorCard", () => {
  const props = {
    name: "Ferde",
    color: "ferde" as const,
    reason: "Fordi du er folkeregistrert i Bergen kommune.",
    prepare: ["Parkeringstillatelse for forflytningshemmede", "Brikkenummer"],
    action: {
      href: "https://ferde.no/fritak",
      label: "Søk fritak hos Ferde",
      destination: "ferde.no",
    },
    contact: { phone: "51 00 00 00", hours: "hverdager 08–15.30" },
    wrongCompanyHref: "/kontakt",
    endorsement: <img src="/autopass.svg" alt="AutoPASS" />,
    reviewed: "Sist kontrollert 1. desember 2026 av Ferde",
  };

  it("names the company, explains why, and links onward with a handoff notice", async () => {
    const { container } = render(<ActorCard {...props} />);
    const card = screen.getByRole("region", { name: "Ferde" });
    expect(card.dataset.color).toBe("ferde");
    expect(within(card).getByText(props.reason)).toBeTruthy();
    expect(
      within(card)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(props.prepare);
    expect(
      within(card).getByRole("link", { name: "Søk fritak hos Ferde" }).getAttribute("href"),
    ).toBe(props.action.href);
    expect(within(card).getByText(/Du forlater autopass.no og går til ferde.no/)).toBeTruthy();
    expect(within(card).getByRole("link", { name: "51 00 00 00" }).getAttribute("href")).toBe(
      "tel:51000000",
    );
    expect(within(card).getByRole("link", { name: "Feil selskap?" }).getAttribute("href")).toBe(
      "/kontakt",
    );
    expect(within(card).getByRole("img", { name: "AutoPASS" })).toBeTruthy();
    expect(within(card).getByText(props.reviewed)).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("keeps the company colour on the card edge and the way onward navy (KONSEPT §4)", () => {
    render(<ActorCard {...props} />);
    const action = screen.getByRole("link", { name: "Søk fritak hos Ferde" });
    expect(action.closest("[data-color]")?.getAttribute("data-color")).toBe("accent");
    expect(screen.getByRole("region", { name: "Ferde" }).dataset.color).toBe("ferde");
  });

  it("uses the heading level it is given", () => {
    render(<ActorCard {...props} headingLevel={3} />);
    expect(screen.getByRole("heading", { level: 3, name: "Ferde" })).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 4 })).toHaveLength(2);
  });
});

describe("TaskGrid", () => {
  it("renders each task as a link with a heading", async () => {
    const { container } = render(
      <TaskGrid
        tasks={[
          {
            id: "faktura",
            href: "/faktura",
            title: "Jeg har fått en faktura",
            description: "Forstå og betal",
          },
          { id: "fritak", href: "/fritak", title: "Søk fritak" },
        ]}
      />,
    );
    const links = screen.getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["/faktura", "/fritak"]);
    expect(screen.getByRole("heading", { level: 3, name: "Jeg har fått en faktura" })).toBeTruthy();
    await expectNoAxeViolations(container);
  });
});

describe("QuestionStep", () => {
  const options = [
    { value: "yes", label: "Ja, jeg har avtale" },
    { value: "no", label: "Nei" },
    {
      value: "unknown",
      label: "Vet ikke",
      description: "Se på fakturaen: står det en utsteder øverst?",
    },
  ];

  it("is a GET form that carries earlier answers and groups options under the question", async () => {
    const { container } = render(
      <QuestionStep
        name="avtale"
        question="Har du avtale om bompengebrikke?"
        options={options}
        action="/kontakt"
        carry={{ oppgave: "kontakt" }}
        step={{ current: 1, total: 3 }}
        backHref="/"
      />,
    );
    const form = container.querySelector("form");
    expect(form?.getAttribute("method")).toBe("get");
    expect(form?.getAttribute("action")).toBe("/kontakt");
    const hidden = container.querySelector<HTMLInputElement>(
      'input[type="hidden"][name="oppgave"]',
    );
    expect(hidden?.value).toBe("kontakt");
    const group = screen.getByRole("group", { name: "Har du avtale om bompengebrikke?" });
    expect(within(group).getAllByRole("radio")).toHaveLength(3);
    expect(screen.getByText("Steg 1 av 3")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Neste" }).getAttribute("type")).toBe("submit");
    expect(screen.getByRole("link", { name: "Tilbake" }).getAttribute("href")).toBe("/");
    await expectNoAxeViolations(container);
  });

  it("checks the previous answer and announces an error", () => {
    render(
      <QuestionStep
        name="avtale"
        question="Har du avtale?"
        options={options}
        action="/kontakt"
        defaultValue="no"
        error="Velg ett av alternativene."
      />,
    );
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Nei" }).checked).toBe(true);
    const group = screen.getByRole("group", { name: "Har du avtale?" });
    expect(group.getAttribute("aria-invalid")).toBe("true");
    const describedBy = group.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(describedBy)?.textContent).toBe("Velg ett av alternativene.");
  });
});

describe("PostcodeField", () => {
  it("asks for four digits with a numeric keyboard", async () => {
    const { container } = render(<PostcodeField action="/fritak/finn-bompengeselskap" />);
    const input = screen.getByRole("textbox", { name: "Postnummer der du er folkeregistrert" });
    expect(input.getAttribute("name")).toBe("postnr");
    expect(input.getAttribute("inputmode")).toBe("numeric");
    expect(input.getAttribute("autocomplete")).toBe("postal-code");
    expect(screen.getByRole("button", { name: "Finn selskap" }).getAttribute("type")).toBe(
      "submit",
    );
    await expectNoAxeViolations(container);
  });

  it("wires label, description and error in server HTML, so it works without JavaScript", () => {
    const html = renderToString(
      <PostcodeField
        action="/x"
        defaultValue="0101"
        error="0101 er et postboksnummer. Skriv postnummeret der du bor."
      />,
    );
    const doc = new DOMParser().parseFromString(html, "text/html");
    const input = doc.querySelector('input[name="postnr"]');
    expect(input?.getAttribute("value")).toBe("0101");
    const label = doc.querySelector(`label[for="${input?.id}"]`);
    expect(label?.textContent).toBe("Postnummer der du er folkeregistrert");
    const described = (input?.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => doc.getElementById(id)?.textContent);
    expect(described.join(" ")).toContain("postboksnummer");
    expect(input?.getAttribute("aria-invalid")).toBe("true");
  });
});

describe("small patterns", () => {
  it("SignalSteps says where you are in words and hides the arcs", () => {
    const { container } = render(<SignalSteps current={2} total={3} />);
    expect(screen.getByText("Steg 2 av 3")).toBeTruthy();
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelectorAll("path[data-lit]")).toHaveLength(2);
  });

  it("SignalSteps shows full signal when done", () => {
    const { container } = render(<SignalSteps current={2} total={2} done />);
    expect(screen.getByText("Full signal")).toBeTruthy();
    expect(container.querySelectorAll("path[data-lit]")).toHaveLength(3);
  });

  it("SignalSteps on the road lights the gantries from the outside in and shows you on it", () => {
    const { container } = render(
      <SignalSteps variant="road" current={2} total={3} title="Kjøpt bil" />,
    );
    expect(screen.getByText("Steg 2 av 3")).toBeTruthy();
    expect(container.querySelector(".pass-signal-steps__road")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    const gantries = [...container.querySelectorAll(".pass-signal-steps__gantries path")];
    expect(gantries.map((p) => p.hasAttribute("data-lit"))).toEqual([false, true, true]);
    expect(container.querySelector(".pass-signal-steps__you")).not.toBeNull();
  });

  it("SignalSteps on the road has reached the dot when done", () => {
    const { container } = render(<SignalSteps variant="road" current={3} total={3} done />);
    expect(screen.getByText("Full signal")).toBeTruthy();
    expect(container.querySelectorAll(".pass-signal-steps__gantries path[data-lit]")).toHaveLength(
      3,
    );
    expect(container.querySelector(".pass-signal-steps__you")).toBeNull();
  });

  it("OfficialBar links to the fraud guide", () => {
    render(<OfficialBar />);
    expect(
      screen.getByRole("link", { name: "Slik kjenner du igjen svindel" }).getAttribute("href"),
    ).toBe("/svindel");
  });
});
