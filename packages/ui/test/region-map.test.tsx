import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  groupKommuner,
  KommuneFilter,
  KommuneList,
  normalizeKommuneQuery,
  RegionMap,
  type RegionMapCompany,
  type RegionMapKommune,
  RegionMapLayout,
  zoomBox,
} from "../src/extensions/region-map/region-map";
import { expectNoAxeViolations } from "./a11y";

// Three squares in a 300 × 100 box: two companies and one kommune the engine cannot place.
const square = (x: number): string => `M${x} 0l100 0 0 100-100 0z`;
const kommuner: RegionMapKommune[] = [
  { nr: "4601", name: "Bergen", bps: "ferde", c: [50, 50], b: [0, 0, 100, 100], d: square(0) },
  {
    nr: "5612",
    name: "Kautokeino",
    official: "Guovdageaidnu",
    officialLang: "se",
    bps: "bpsnord",
    c: [150, 50],
    b: [100, 0, 200, 100],
    d: square(100),
  },
  { nr: "1103", name: "Stavanger", bps: "ferde", c: [60, 40], b: [0, 0, 90, 90], d: square(0) },
  {
    nr: "1818",
    name: "Herøy (Nordland)",
    bps: "bpsnord",
    c: [160, 60],
    b: [100, 0, 200, 100],
    d: square(100),
  },
  {
    nr: "9999",
    name: "Ingensted",
    bps: "ukjent",
    c: [250, 50],
    b: [200, 0, 300, 100],
    d: square(200),
  },
];
const companies: RegionMapCompany[] = [
  { id: "ferde", name: "Ferde", color: "ferde", href: "?selskap=ferde" },
  { id: "bpsnord", name: "Bompengeselskap Nord", color: "bpsnord", href: "?selskap=bpsnord" },
];
const viewBox = [0, 0, 300, 100] as const;
const hrefOf = (k: RegionMapKommune) => `/finn-bompengeselskap?kommune=${k.nr}`;

describe("normalizeKommuneQuery", () => {
  it("spells out æøå and drops accents and case", () => {
    expect(normalizeKommuneQuery("  BÆRUM ")).toBe("baerum");
    expect(normalizeKommuneQuery("Herøy")).toBe("heroy");
    expect(normalizeKommuneQuery("Guovdageaidnu")).toBe("guovdageaidnu");
    expect(normalizeKommuneQuery("Kárášjohka")).toBe("karasjohka");
  });
});

describe("groupKommuner", () => {
  it("groups by company in legend order, sorted by name, and leaves out unplaced kommuner", () => {
    const { groups, shown, selected } = groupKommuner({ kommuner, companies, hrefOf });
    expect(groups.map((g) => g.id)).toEqual(["ferde", "bpsnord"]);
    expect(groups[0]?.items.map((i) => i.name)).toEqual(["Bergen", "Stavanger"]);
    expect(groups[1]?.items.map((i) => i.name)).toEqual(["Herøy (Nordland)", "Kautokeino"]);
    expect(groups[0]?.items[0]?.href).toBe("/finn-bompengeselskap?kommune=4601");
    expect(groups.every((g) => !g.open)).toBe(true);
    expect(shown).toBe(4);
    expect(selected).toBeUndefined();
  });

  it("opens the active company's group", () => {
    const { groups } = groupKommuner({ kommuner, companies, hrefOf, activeCompany: "bpsnord" });
    expect(groups.map((g) => g.open)).toEqual([false, true]);
  });

  it("filters by name, Sámi name and number, and selects the single hit", () => {
    const byName = groupKommuner({ kommuner, companies, hrefOf, query: "stav" });
    expect(byName.groups.map((g) => g.id)).toEqual(["ferde"]);
    expect(byName.groups[0]?.open).toBe(true);
    expect(byName.groups[0]?.total).toBe(2);
    expect(byName.selected?.nr).toBe("1103");

    expect(groupKommuner({ kommuner, companies, hrefOf, query: "guovda" }).selected?.nr).toBe(
      "5612",
    );
    expect(groupKommuner({ kommuner, companies, hrefOf, query: "1818" }).selected?.nr).toBe("1818");
    expect(groupKommuner({ kommuner, companies, hrefOf, query: "heroy" }).shown).toBe(1);
  });

  it("selects an exact name among several hits, and nothing when it is ambiguous", () => {
    const exact = groupKommuner({ kommuner, companies, hrefOf, query: "bergen" });
    expect(exact.selected?.nr).toBe("4601");
    const many = groupKommuner({ kommuner, companies, hrefOf, query: "e" });
    expect(many.shown).toBe(4);
    expect(many.selected).toBeUndefined();
  });

  it("returns no groups when nothing matches", () => {
    const none = groupKommuner({ kommuner, companies, hrefOf, query: "Atlantis" });
    expect(none.groups).toEqual([]);
    expect(none.shown).toBe(0);
  });
});

describe("zoomBox", () => {
  it("keeps the full map without a company", () => {
    expect(zoomBox(viewBox, kommuner)).toEqual(viewBox);
  });

  it("frames the company's kommuner at the map's aspect ratio", () => {
    const [, , w, h] = zoomBox(viewBox, kommuner, "ferde");
    expect(w / h).toBeCloseTo(3, 1);
    const [x, , width] = zoomBox(viewBox, kommuner, "ferde");
    expect(x).toBeLessThanOrEqual(0);
    expect(x + width).toBeGreaterThanOrEqual(100);
  });
});

describe("RegionMap", () => {
  it("makes each company region one named link and draws a text legend", async () => {
    const { container } = render(
      <RegionMap
        viewBox={viewBox}
        kommuner={kommuner}
        companies={companies}
        caption="© Kartverket"
      />,
    );
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);
    expect(
      screen.getByRole("link", { name: "Ferde: vis de 2 kommunene" }).getAttribute("href"),
    ).toBe("?selskap=ferde");
    const legend = container.querySelector(".pass-region-map__legend") as HTMLElement;
    expect(within(legend).getByText("Bompengeselskap Nord")).toBeTruthy();
    expect(within(legend).getByText("Ikke plassert")).toBeTruthy();
    expect(screen.getByText("© Kartverket")).toBeTruthy();
    // Kommune paths are not focusable: only the five region links are tab stops.
    expect(container.querySelectorAll("path[tabindex]")).toHaveLength(0);
    await expectNoAxeViolations(container);
  });

  it("marks the active company and dims the others", () => {
    const { container } = render(
      <RegionMap
        viewBox={viewBox}
        kommuner={kommuner}
        companies={companies}
        activeCompany="ferde"
      />,
    );
    const ferde = screen.getByRole("link", { name: /^Ferde/ });
    expect(ferde.getAttribute("aria-current")).toBe("true");
    const nord = screen.getByRole("link", { name: /^Bompengeselskap Nord/ });
    expect(nord.hasAttribute("data-dimmed")).toBe(true);
    expect(container.querySelector("svg")?.getAttribute("viewBox")).not.toBe("0 0 300 100");
  });

  it("puts the dot and the name on the selected kommune", () => {
    const { container } = render(
      <RegionMap viewBox={viewBox} kommuner={kommuner} companies={companies} selected="5612" />,
    );
    expect(container.querySelector(".pass-region-map__dot")).not.toBeNull();
    expect(container.querySelector(".pass-region-map__pin")?.textContent).toBe("Kautokeino");
    expect(container.querySelector('[data-selected=""]')).not.toBeNull();
  });
});

describe("KommuneList and KommuneFilter", () => {
  it("renders one native details per company with kommune links and Sámi names marked", async () => {
    const { groups } = groupKommuner({ kommuner, companies, hrefOf, activeCompany: "bpsnord" });
    const { container } = render(<KommuneList groups={groups} />);
    const details = container.querySelectorAll("details");
    expect(details).toHaveLength(2);
    expect(details[1]?.open).toBe(true);
    expect(details[0]?.open).toBe(false);
    expect(within(details[0] as HTMLElement).getByText("2 kommuner")).toBeTruthy();
    const link = screen.getByRole("link", { name: /Kautokeino/ });
    expect(link.getAttribute("href")).toBe("/finn-bompengeselskap?kommune=5612");
    expect(within(link).getByText("Guovdageaidnu").getAttribute("lang")).toBe("se");
    await expectNoAxeViolations(container);
  });

  it("opens a closed group from its summary, without script of our own", async () => {
    const { groups } = groupKommuner({ kommuner, companies, hrefOf });
    const { container } = render(<KommuneList groups={groups} />);
    const summary = container.querySelector("summary") as HTMLElement;
    await userEvent.click(summary);
    expect(container.querySelector("details")?.open).toBe(true);
  });

  it("shows «3 av 91»-style counts while filtered", () => {
    const { groups } = groupKommuner({ kommuner, companies, hrefOf, query: "berg" });
    render(<KommuneList groups={groups} />);
    expect(screen.getByText("1 av 2")).toBeTruthy();
  });

  it("is a plain GET form with a labelled field", async () => {
    const { container } = render(
      <KommuneFilter
        action="/bompengeselskap-kart"
        value="berg"
        label="Søk etter kommune"
        hint="Navn eller kommunenummer"
        submit="Vis"
        clear={{ href: "/bompengeselskap-kart", label: "Vis alle kommuner" }}
      />,
    );
    const form = container.querySelector("form") as HTMLFormElement;
    expect(form.method).toBe("get");
    expect(form.getAttribute("action")).toBe("/bompengeselskap-kart");
    const input = screen.getByRole("searchbox", { name: "Søk etter kommune" });
    expect(input.getAttribute("name")).toBe("q");
    expect((input as HTMLInputElement).value).toBe("berg");
    // Set by the server; <ds-field> may add the same id again once it upgrades.
    const [describedBy = ""] = (input.getAttribute("aria-describedby") ?? "").split(" ");
    expect(document.getElementById(describedBy)?.textContent).toBe("Navn eller kommunenummer");
    expect(screen.getByRole("link", { name: "Vis alle kommuner" })).toBeTruthy();
    await expectNoAxeViolations(container);
  });
});

describe("RegionMapLayout", () => {
  it("puts the list before the map in the source", () => {
    const { container } = render(<RegionMapLayout list={<p>liste</p>} map={<p>kart</p>} />);
    expect(container.textContent).toBe("listekart");
  });
});
