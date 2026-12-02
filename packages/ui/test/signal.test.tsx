import { render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  cornerArc,
  RoadLine,
  RoadSteps,
  SIGNAL_ARCS,
  SignalFan,
  SignalFanArt,
  SignalMark,
  StepByStepList,
  Surface,
  WhoDoesWhat,
} from "../src/signal";
import { expectNoAxeViolations } from "./a11y";

describe("geometry", () => {
  it("draws corner arcs centred on the top-right corner", () => {
    expect(cornerArc(80)).toBe("M20 0 A80 80 0 0 0 100 80");
    expect(SIGNAL_ARCS).toHaveLength(3);
  });
});

describe("SignalMark", () => {
  it("is decoration by default and lights arcs innermost first", async () => {
    const { container } = render(<SignalMark lit={2} />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    const arcs = container.querySelectorAll(".pass-signal-mark__arc");
    expect([...arcs].map((a) => a.hasAttribute("data-lit"))).toEqual([true, true, false]);
    expect(container.querySelector(".pass-signal-mark__dot")).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("gets an accessible name when titled", async () => {
    const { container } = render(<SignalMark title="Full signal" />);
    expect(screen.getByRole("img", { name: "Full signal" })).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("exposes tone, size and motion flags for the CSS", () => {
    const { container } = render(
      <SignalMark tone="contrast" size="xl" animate pulse corner fade dot={false} lit={0} />,
    );
    const svg = container.querySelector("svg") as SVGElement;
    expect(svg.dataset.tone).toBe("contrast");
    expect(svg.dataset.scale).toBe("xl");
    for (const flag of ["animate", "pulse", "corner", "fade"]) {
      expect(svg.hasAttribute(`data-${flag}`)).toBe(true);
    }
    expect(container.querySelector(".pass-signal-mark__dot")).toBeNull();
    expect(container.querySelectorAll("[data-lit]:not(svg)")).toHaveLength(0);
  });
});

describe("SignalFan", () => {
  it("masks a photo and keeps its alt text; echo arcs and dot are hidden", async () => {
    const { container } = render(<SignalFan src="/fjord.jpg" alt="Vei langs fjorden" />);
    const img = screen.getByRole("img", { name: "Vei langs fjorden" });
    expect(img.closest(".pass-signal-mask")).toBeTruthy();
    expect(container.querySelector(".pass-signal-fan__echo")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    expect(container.querySelector(".pass-signal-fan__dot")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    await expectNoAxeViolations(container);
  });

  it("draws placeholder art when there is no image", async () => {
    const { container } = render(<SignalFan artLabel="Vei gjennom fjellandskap" tone="sol" />);
    expect(screen.getByRole("img", { name: "Vei gjennom fjellandskap" })).toBeTruthy();
    expect(container.querySelector(".pass-signal-fan")?.getAttribute("data-tone")).toBe("sol");
    await expectNoAxeViolations(container);
  });

  it("renders children and can drop arcs and dot", () => {
    const { container } = render(
      <SignalFan arcs={false} dot={false} size="sm">
        <span>innhold</span>
      </SignalFan>,
    );
    expect(screen.getByText("innhold")).toBeTruthy();
    expect(container.querySelector(".pass-signal-fan__echo")).toBeNull();
    expect(container.querySelector(".pass-signal-fan__dot")).toBeNull();
  });

  it("keeps unnamed art decorative", () => {
    const { container } = render(<SignalFanArt />);
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("RoadLine", () => {
  it("is decoration and ends in the dot", async () => {
    const { container } = render(<RoadLine orientation="horizontal" />);
    const line = container.firstElementChild as HTMLElement;
    expect(line.getAttribute("aria-hidden")).toBe("true");
    expect(line.dataset.orientation).toBe("horizontal");
    expect(container.querySelector(".pass-road-line__dot")).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("draws a winding curve for both axes, and can skip the dot", () => {
    const { container } = render(<RoadLine shape="winding" end={false} />);
    expect(container.querySelectorAll(".pass-road-line__curve")).toHaveLength(2);
    expect(container.querySelector(".pass-road-line__dot")).toBeNull();
  });
});

describe("RoadSteps", () => {
  const steps = [
    {
      id: "si-opp",
      title: "Si opp brukeravtalen",
      body: "Kontakt utstederen din.",
      link: { href: "/utsteder", label: "Finn utstederen din" },
    },
    { id: "brikke", title: "Fjern brikken fra bilen", body: "Brikken hører til avtalen." },
    { id: "vent", title: "Vent på registrering", body: <p>Én til fem virkedager.</p> },
  ];

  it("is an ordered list with headings, bodies and links", async () => {
    const { container } = render(<RoadSteps steps={steps} destination="Ferdig" />);
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(
      steps.map((s) => s.title),
    );
    expect(screen.getByRole("link", { name: "Finn utstederen din" }).getAttribute("href")).toBe(
      "/utsteder",
    );
    expect(screen.getByText("Én til fem virkedager.")).toBeTruthy();
    expect(screen.getByText("Ferdig")).toBeTruthy();
    for (const marker of container.querySelectorAll(".pass-road-steps__marker")) {
      expect(marker.getAttribute("aria-hidden")).toBe("true");
    }
    await expectNoAxeViolations(container);
  });

  it("marks the current step for assistive technology and passed/ahead for styling", async () => {
    const { container } = render(<RoadSteps steps={steps} current={2} headingLevel={2} />);
    const items = screen.getAllByRole("listitem");
    expect(items.map((li) => li.dataset.state)).toEqual(["passed", "current", "ahead"]);
    expect(items[1]?.getAttribute("aria-current")).toBe("step");
    expect(
      screen.getByRole("heading", { level: 2, name: "Fjern brikken fra bilen, Du er her" }),
    ).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("is also exported as StepByStepList and translates its label", () => {
    render(<StepByStepList steps={steps} current={1} labels={{ current: "You are here" }} />);
    expect(
      screen.getByRole("heading", { name: "Si opp brukeravtalen, You are here" }),
    ).toBeTruthy();
  });

  it("renders on the server without JavaScript", () => {
    const html = renderToString(<RoadSteps steps={steps} orientation="auto" />);
    expect(html).toContain("<ol");
    expect(html).toContain('data-orientation="auto"');
  });
});

describe("Surface", () => {
  it("is a labelled section and inverts colours on navy", async () => {
    const { container } = render(
      <Surface tone="navy" labelledBy="spar">
        <h2 id="spar">20 % rabatt med brikke</h2>
      </Surface>,
    );
    const region = screen.getByRole("region", { name: "20 % rabatt med brikke" });
    expect(region.dataset.tone).toBe("navy");
    expect(region.classList.contains("pass-on-navy")).toBe(true);
    await expectNoAxeViolations(container);
  });

  it("puts a road in its own decorative lane", () => {
    const { container } = render(
      <Surface tone="sand" as="div" road={<RoadLine />}>
        <p>Innhold</p>
      </Surface>,
    );
    const lane = container.querySelector(".pass-surface__road");
    expect(lane?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".pass-surface__content")?.textContent).toBe("Innhold");
    expect(container.querySelector(".pass-on-navy")).toBeNull();
  });
});

describe("WhoDoesWhat", () => {
  const roles = [
    {
      id: "ordningen",
      title: "AutoPASS-ordningen",
      summary: "Felles regler og teknikk.",
      when: "Du vil forstå hvordan bompenger fungerer.",
    },
    {
      id: "utsteder",
      title: "Utstederen din",
      who: "For eksempel Flyt eller SkyttelPASS",
      summary: "Gir deg brikke og avtale.",
      link: { href: "/utsteder", label: "Finn utstederen din" },
    },
    {
      id: "bps",
      title: "Bompengeselskapet",
      summary: "Sender faktura når du kjører uten avtale.",
      emphasis: true,
    },
  ];

  it("names the section by its heading and lists the three roles", async () => {
    const { container } = render(
      <WhoDoesWhat
        heading="Avtalen din bestemmer hvem du kontakter"
        intro="Har du brikke og avtale, er det utstederen din."
        action={{ href: "/hvem", label: "Finn ut hvem du skal kontakte" }}
        roles={roles}
      />,
    );
    const region = screen.getByRole("region", { name: "Avtalen din bestemmer hvem du kontakter" });
    expect(region.dataset.tone).toBe("sand");
    const list = within(region).getByRole("list");
    expect(
      within(list)
        .getAllByRole("heading", { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(["AutoPASS-ordningen", "Utstederen din", "Bompengeselskapet"]);
    expect(screen.getByText("Kontakt dem når:")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Finn ut hvem du skal kontakte" })).toBeTruthy();
    expect(container.querySelectorAll(".pass-on-navy")).toHaveLength(1);
    // The road turns off into every card and ends in a dot on each; all decoration.
    const arrivals = container.querySelectorAll(".pass-wdw__arrive");
    expect(arrivals).toHaveLength(3);
    for (const dot of arrivals) expect(dot.getAttribute("aria-hidden")).toBe("true");
    await expectNoAxeViolations(container);
  });

  it("follows the heading level and labels it is given", () => {
    render(
      <WhoDoesWhat
        heading="Who does what"
        headingLevel={3}
        roles={roles}
        labels={{ eyebrow: "Roles", start: "You", when: "Contact them when:" }}
      />,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Who does what" })).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 4 })).toHaveLength(3);
    expect(screen.getByText("You")).toBeTruthy();
    expect(screen.getByText("Roles")).toBeTruthy();
  });

  it("draws the scheme as a sign over the road, not a turn, and keeps it in the list", async () => {
    const { container } = render(
      <WhoDoesWhat
        heading="Avtalen din bestemmer hvem du kontakter"
        roles={roles.map((role) => (role.id === "ordningen" ? { ...role, frame: true } : role))}
      />,
    );
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]?.hasAttribute("data-frame")).toBe(true);
    expect(items[0]?.querySelector(".pass-wdw__arrive")).toBeNull();
    expect(container.querySelectorAll(".pass-wdw__arrive")).toHaveLength(2);
    await expectNoAxeViolations(container);
  });

  it("forks into a list of conditions in text, with the road as decoration", async () => {
    const { container } = render(
      <WhoDoesWhat
        layout="fork"
        heading="Avtalen din bestemmer hvem du kontakter"
        action={{ href: "/kontakt", label: "Finn ut hvem du skal kontakte" }}
        roles={[
          {
            id: "utsteder",
            condition: "Med avtale",
            title: "Utstederen din",
            who: "f.eks. Flyt eller SkyttelPASS",
          },
          {
            id: "bps",
            condition: "Uten avtale",
            title: "Bompengeselskapet som eier bomstasjonen",
            emphasis: true,
          },
        ]}
      />,
    );
    const region = screen.getByRole("region", { name: "Avtalen din bestemmer hvem du kontakter" });
    const items = within(within(region).getByRole("list")).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual([
      "Med avtaleUtstederen din – f.eks. Flyt eller SkyttelPASS",
      "Uten avtaleBompengeselskapet som eier bomstasjonen",
    ]);
    // The condition is words, not only the navy colour.
    expect(items[1]?.querySelector("strong")?.textContent).toBe("Uten avtale");
    expect(items[1]?.querySelector(".pass-on-navy")).not.toBeNull();
    expect(container.querySelector(".pass-wdw__fork-road")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    // A real fork: one branch and one end dot per condition, all decoration.
    expect(container.querySelectorAll(".pass-wdw__fork-road .pass-wdw__fork-dash")).toHaveLength(2);
    const arrivals = container.querySelectorAll(".pass-wdw__arrive");
    expect(arrivals).toHaveLength(2);
    for (const dot of arrivals) expect(dot.getAttribute("aria-hidden")).toBe("true");
    // No role headings in the fork; «Du» still starts the road.
    expect(within(region).getAllByRole("heading")).toHaveLength(1);

    expect(screen.getByText("Du")).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("lays the diagonal road as one decorative path, stepping the cards along it", async () => {
    const { container } = render(
      <WhoDoesWhat
        layout="diagonal"
        heading="Avtalen din bestemmer hvem du kontakter"
        roles={[
          { id: "utsteder", condition: "Med avtale", title: "Utstederen din" },
          { id: "bps", condition: "Uten avtale", title: "Bompengeselskapet", emphasis: true },
        ]}
      />,
    );
    const road = container.querySelector(".pass-wdw__road");
    expect(road?.getAttribute("data-layout")).toBe("diagonal");
    expect(container.querySelectorAll(".pass-wdw__fork-road .pass-wdw__fork-dash")).toHaveLength(1);
    expect(container.querySelector(".pass-wdw__fork-road")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    const items = [...container.querySelectorAll<HTMLElement>(".pass-wdw__item")];
    expect(items.map((li) => li.style.getPropertyValue("--pass-wdw-at"))).toEqual(["0.5", "1"]);
    expect(items.map((li) => li.querySelector("strong")?.textContent)).toEqual([
      "Med avtale",
      "Uten avtale",
    ]);
    await expectNoAxeViolations(container);
  });
});
