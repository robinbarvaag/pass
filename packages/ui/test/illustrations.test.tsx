import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  ILLUSTRATION_NAMES,
  ILLUSTRATION_TITLES,
  Illustration,
  isIllustrationName,
} from "../src/illustrations";
import { PRIKKEN_ICON_NAMES, PrikkenIcon } from "../src/patterns/prikken-icon";
import { expectNoAxeViolations } from "./a11y";

const HEX = /#[0-9a-f]{3,8}\b/i;

describe("Illustration", () => {
  it("covers one motif per task and audience", () => {
    expect(ILLUSTRATION_NAMES).toEqual(
      expect.arrayContaining([
        "bomstasjon",
        "brikke",
        "ditt-kort",
        "postnummer",
        "faktura",
        "utland",
        "fritak",
        "tunge",
        "klage",
        "kontakt",
        "tur",
        "eierskifte",
      ]),
    );
    for (const name of ILLUSTRATION_NAMES) {
      expect(ILLUSTRATION_TITLES[name]).toBeTruthy();
    }
  });

  it.each(ILLUSTRATION_NAMES)(
    "%s is decorative by default, prints its colour offset and carries the signal",
    (name) => {
      const { container } = render(<Illustration name={name} />);
      const svg = container.querySelector("svg");
      expect(svg?.getAttribute("aria-hidden")).toBe("true");
      expect(svg?.getAttribute("role")).toBeNull();
      expect(svg?.getAttribute("data-name")).toBe(name);

      const offset = svg?.querySelector(".pass-illu__offset");
      expect(offset?.getAttribute("transform")).toBe("translate(5 5)");
      expect(offset?.children.length).toBeGreaterThan(0);

      // The logo's signal: one dot and three arcs.
      expect(svg?.querySelectorAll(".pass-illu__dot")).toHaveLength(1);
      expect(svg?.querySelectorAll(".pass-illu__arc")).toHaveLength(3);
    },
  );

  it("takes colour from tokens via CSS, never from hex in the markup", () => {
    const html = ILLUSTRATION_NAMES.map((name) =>
      renderToString(<Illustration name={name} />),
    ).join("");
    expect(html).not.toMatch(HEX);
  });

  it("becomes a named image when given a title", async () => {
    const { container } = render(
      <Illustration name="faktura" title={ILLUSTRATION_TITLES.faktura} />,
    );
    const img = screen.getByRole("img", { name: "Faktura som stikker opp av en konvolutt" });
    expect(img.getAttribute("aria-hidden")).toBeNull();
    await expectNoAxeViolations(container);
  });

  it.each([
    ["tur", "Vei fra start til mål som går under en bomstasjon, med mynter ved veien"],
    ["eierskifte", "Bil sett forfra og bilnøkkelen som går fra én hånd til en annen"],
  ] as const)("%s is a named image with its bokmål title and passes axe", async (name, label) => {
    const { container } = render(
      <figure>
        <Illustration name={name} title={ILLUSTRATION_TITLES[name]} surface="sand" />
        <Illustration name={name} surface="navy" />
      </figure>,
    );
    expect(screen.getByRole("img", { name: label }).getAttribute("data-name")).toBe(name);
    // The untitled copy stays decorative.
    expect(screen.getAllByRole("img")).toHaveLength(1);
    await expectNoAxeViolations(container);
  });

  it("gallery of all motifs, titled and decorative, has no axe violations", async () => {
    const { container } = render(
      <main>
        <h1>Illustrasjoner</h1>
        {ILLUSTRATION_NAMES.map((name) => (
          <figure key={name}>
            <Illustration name={name} surface="sand" />
            <figcaption>{name}</figcaption>
          </figure>
        ))}
        <Illustration name="kontakt" title={ILLUSTRATION_TITLES.kontakt} surface="navy" />
      </main>,
    );
    expect(screen.getAllByRole("img")).toHaveLength(1);
    await expectNoAxeViolations(container);
  });

  it("marks the surface only when one is chosen and keeps extra classes", () => {
    const { container } = render(
      <>
        <Illustration name="brikke" />
        <Illustration name="brikke" surface="ice" className="hero-art" />
      </>,
    );
    const [plain, ice] = container.querySelectorAll("svg");
    expect(plain?.hasAttribute("data-surface")).toBe(false);
    expect(ice?.getAttribute("data-surface")).toBe("ice");
    expect(ice?.getAttribute("class")).toBe("pass-illu hero-art");
  });

  it("renders on the server without JavaScript", () => {
    const html = renderToString(<Illustration name="bomstasjon" title="Bomstasjon" />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    const svg = doc.querySelector("svg");
    expect(svg?.getAttribute("role")).toBe("img");
    expect(svg?.getAttribute("aria-label")).toBe("Bomstasjon");
    expect(svg?.getAttribute("focusable")).toBe("false");
  });

  it("guards names", () => {
    expect(isIllustrationName("fritak")).toBe(true);
    expect(isIllustrationName("toString")).toBe(false);
    expect(isIllustrationName(42)).toBe(false);
  });
});

describe("PrikkenIcon gallery", () => {
  it.each(PRIKKEN_ICON_NAMES)("%s has the signal dot and hides itself without a title", (name) => {
    const { container } = render(<PrikkenIcon name={name} />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(svg?.querySelectorAll(".pass-prikken__dot")).toHaveLength(1);
  });

  it.each(PRIKKEN_ICON_NAMES)("%s is duotone by default and bare stroke as line", (name) => {
    const line = render(<PrikkenIcon name={name} variant="line" />);
    expect(line.container.querySelector(".pass-prikken__tone")).toBeNull();
    const duo = render(<PrikkenIcon name={name} />);
    const tone = duo.container.querySelector(".pass-prikken__tone");
    expect(tone?.childElementCount).toBe(1);
    // The tone sits under the stroke: first child, before the paths and the dot.
    expect(duo.container.querySelector("svg")?.firstElementChild).toBe(tone);
  });

  it("lights up inside a link without changing its accessible name", async () => {
    const { container } = render(
      <a href="/faktura">
        <PrikkenIcon name="receipt" /> Jeg har fått en faktura
      </a>,
    );
    expect(screen.getByRole("link", { name: "Jeg har fått en faktura" })).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("is a named image when it stands alone", () => {
    render(<PrikkenIcon name="globe" title="Utenlandsk kjøretøy" />);
    expect(screen.getByRole("img", { name: "Utenlandsk kjøretøy" })).toBeTruthy();
  });
});
