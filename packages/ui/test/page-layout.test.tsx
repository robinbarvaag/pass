import { render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  Callout,
  IssuerGrid,
  monogram,
  PageAsideSection,
  PageHeader,
  PageLayout,
  PageToc,
  Prose,
} from "../src/frame";
import { expectNoAxeViolations } from "./a11y";

describe("PageLayout", () => {
  it("puts the header, the reading column and the aside in one container", async () => {
    const { container } = render(
      <main>
        <PageLayout
          header={<PageHeader eyebrow="Om ordningen" title="Om bompengeordningen" lead="Kort." />}
          toc={<PageToc items={[{ id: "a", label: "Første" }]} />}
          aside={
            <PageAsideSection title="Hvem kan hjelpe?">
              <p>Bompengeselskapene</p>
            </PageAsideSection>
          }
        >
          <Prose>
            <h2 id="a">Første</h2>
            <p>Tekst.</p>
          </Prose>
        </PageLayout>
      </main>,
    );
    const root = container.querySelector(".pass-page");
    expect(root?.classList.contains("pass-container")).toBe(true);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Om bompengeordningen");
    // Phones read the toc first, then the text, then the aside.
    const order = [...(container.querySelector(".pass-page__grid")?.children ?? [])].map(
      (el) => el.className,
    );
    expect(order).toEqual(["pass-page__toc", "pass-page__main", "pass-page__aside"]);
    // Not a nested complementary landmark: <main> already holds the page.
    expect(container.querySelector("aside")).toBeNull();
    expect(screen.getByRole("navigation", { name: "På denne siden" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Første" }).getAttribute("href")).toBe("#a");
    expect(screen.getByRole("region", { name: "Hvem kan hjelpe?" })).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("leaves out the grid when there is nothing but a header", () => {
    const html = renderToString(<PageLayout header={<PageHeader title="Vi fant ikke siden" />} />);
    expect(html).not.toContain("pass-page__grid");
  });

  it("hides the illustration and the road from screen readers", () => {
    const { container } = render(
      <PageHeader title="Tittel" illustration={<svg data-testid="art" />} />,
    );
    expect(container.querySelector(".pass-page-header__visual")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    expect(container.querySelector(".pass-road-line")?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".pass-page-header")?.hasAttribute("data-illustration")).toBe(
      true,
    );
  });

  it("renders no toc without headings", () => {
    const { container } = render(<PageToc items={[]} />);
    expect(container.innerHTML).toBe("");
  });

  it("names a callout by its title", async () => {
    const { container } = render(
      <Callout title="Godt å vite">
        <p>Alle bomstasjoner er automatiske.</p>
      </Callout>,
    );
    const region = screen.getByRole("region", { name: "Godt å vite" });
    expect(region.getAttribute("data-tone")).toBe("signal-is");
    await expectNoAxeViolations(container);
  });
});

describe("IssuerGrid", () => {
  const issuers = [
    {
      id: "flyt",
      name: "Flyt",
      href: "https://flytpass.no/",
      audiences: ["privatperson", "bedrift"] as const,
    },
    {
      id: "brobizz",
      name: "BroBizz",
      href: "https://www.brobizz.com/",
      description: "Utsteder brikker kun til forretningskunder.",
      audiences: ["bedrift"] as const,
    },
    { id: "uten-lenke", name: "Uten Lenke" },
  ];

  it("gives each card one pill button, described by the handoff notice", async () => {
    const { container } = render(
      <IssuerGrid issuers={issuers.map((i) => ({ ...i, audiences: [...(i.audiences ?? [])] }))} />,
    );
    const cards = screen
      .getAllByRole("listitem")
      .filter((li) => li.parentElement === container.firstChild);
    expect(cards).toHaveLength(3);

    const flyt = within(cards[0] as HTMLElement);
    const go = flyt.getByRole("link", { name: "Gå til Flyt" });
    expect(go.getAttribute("href")).toBe("https://flytpass.no/");
    expect(go.classList.contains("ds-button")).toBe(true);
    // Same tab, like ActorCard: the notice says where you go instead.
    expect(go.hasAttribute("target")).toBe(false);
    const notice = document.getElementById(go.getAttribute("aria-describedby") ?? "");
    expect(notice?.textContent).toBe("Du forlater autopass.no og går til flytpass.no.");
    expect(flyt.getByRole("list", { name: "Passer for" }).textContent).toBe("PrivatBedrift");

    // The www. is dropped from the destination; the note is shown as it is.
    const brobizz = within(cards[1] as HTMLElement);
    expect(brobizz.getByText("Du forlater autopass.no og går til brobizz.com.")).toBeTruthy();
    expect(brobizz.getByText("Utsteder brikker kun til forretningskunder.")).toBeTruthy();

    // No address: no button, and no made-up facts.
    const none = within(cards[2] as HTMLElement);
    expect(none.queryByRole("link")).toBeNull();
    expect(none.queryByRole("list")).toBeNull();
    await expectNoAxeViolations(container);
  });

  it("shows a monogram tile, hidden from screen readers, when there is no logo", () => {
    const { container } = render(<IssuerGrid issuers={[{ id: "s", name: "SkyttelPASS" }]} />);
    const tile = container.querySelector(".pass-issuer__monogram");
    expect(tile?.getAttribute("aria-hidden")).toBe("true");
    expect(tile?.getAttribute("data-initials")).toBe("SP");
  });

  it("uses the logo when there is one", () => {
    const { container } = render(
      <IssuerGrid issuers={[{ id: "f", name: "Ferde", logo: <img src="/ferde.png" alt="" /> }]} />,
    );
    expect(container.querySelector(".pass-issuer__monogram")).toBeNull();
    expect(container.querySelector(".pass-issuer__logo img")?.getAttribute("src")).toBe(
      "/ferde.png",
    );
  });

  it("makes the name the link in the compact variant", async () => {
    const { container } = render(
      <IssuerGrid
        variant="compact"
        issuers={[{ id: "f", name: "Flyt", href: "https://flytpass.no/" }]}
      />,
    );
    const link = screen.getByRole("link");
    expect(link.textContent).toBe("Flyt (Du forlater autopass.no og går til flytpass.no.)");
    expect(container.querySelector(".ds-button")).toBeNull();
    await expectNoAxeViolations(container);
  });

  it("takes labels in other languages", () => {
    render(
      <IssuerGrid
        issuers={[{ id: "f", name: "Flyt", href: "https://flytpass.no/", audiences: ["bedrift"] }]}
        labels={{
          go: (name) => `Go to ${name}`,
          leaving: (d) => `You are leaving autopass.no for ${d}.`,
          audience: { bedrift: "Business" },
        }}
      />,
    );
    expect(screen.getByRole("link", { name: "Go to Flyt" })).toBeTruthy();
    expect(screen.getByText("Business")).toBeTruthy();
  });

  it("renders nothing for an empty list", () => {
    expect(renderToString(<IssuerGrid issuers={[]} />)).toBe("");
  });
});

describe("monogram", () => {
  it.each([
    ["SkyttelPASS", "SP"],
    ["AutoSync", "AS"],
    ["ØresundPay", "ØP"],
    ["BroBizz", "BB"],
    ["Ayvens Norge AS", "AN"],
    ["Flyt", "F"],
    ["Tolltickets", "T"],
  ])("%s → %s", (name, initials) => {
    expect(monogram(name)).toBe(initials);
  });
});
