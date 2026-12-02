import { render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  HowWeCalculated,
  RouteSketch,
  TollCalculatorErrors,
  TollCalculatorForm,
  TollCalculatorLayout,
  TollCalculatorTeaser,
  type TollCalculatorValues,
  TollEstimateNote,
  TollPassages,
  TollTotal,
  tollFieldId,
} from "../src/calculator";
import {
  NLOD_LINE,
  storyPassages,
  storyPlaces,
  storyRoute,
  storyRules,
  storyStops,
} from "../src/calculator/story-data";
import { expectNoAxeViolations } from "./a11y";

const values: TollCalculatorValues = {
  from: "bergen-lufthavn",
  to: "bergen-sentrum",
  date: "2026-12-01",
  time: "07:30",
  vehicle: "personbil",
  fuel: "fossil",
  agreement: true,
};

function parse(html: string) {
  return new DOMParser().parseFromString(html, "text/html");
}

describe("TollCalculatorForm", () => {
  it("is a GET form with labelled fields, radio groups in fieldsets and the agreement switch", async () => {
    const { container } = render(
      <TollCalculatorForm
        action="/bompengekalkulator#resultat"
        places={storyPlaces}
        values={values}
      />,
    );
    const form = container.querySelector("form");
    expect(form?.getAttribute("method")).toBe("get");
    expect(form?.getAttribute("action")).toBe("/bompengekalkulator#resultat");
    expect((screen.getByLabelText("Fra") as HTMLSelectElement).value).toBe("bergen-lufthavn");
    expect((screen.getByLabelText("Til") as HTMLSelectElement).name).toBe("til");
    expect(screen.getByRole("group", { name: "Kjøretøy" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Drivstoff" })).toBeTruthy();
    const toggle = screen.getByRole("switch", { name: "Jeg har brikke og avtale" });
    expect((toggle as HTMLInputElement).checked).toBe(true);
    expect(screen.getByRole("button", { name: "Regn ut bompenger" })).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("ties labels to fields in the server HTML, before any script runs", () => {
    const doc = parse(
      renderToString(
        <TollCalculatorForm action="/k" places={storyPlaces} values={values} idPrefix="k" />,
      ),
    );
    for (const field of ["from", "to", "date", "time"] as const) {
      const id = tollFieldId("k", field);
      expect(doc.getElementById(id)).toBeTruthy();
      expect(doc.querySelector(`label[for="${id}"]`)).toBeTruthy();
    }
    // The place note describes both selects.
    const note = doc.querySelector(".pass-calc-form__note")?.id;
    expect(doc.getElementById("k-from")?.getAttribute("aria-describedby")).toContain(note);
  });

  it("shows a field error and an error summary that links to the field", async () => {
    const errors = { to: "Fra og til er samme sted. Velg et annet sted å kjøre til." };
    const { container } = render(
      <>
        <TollCalculatorErrors idPrefix="k" errors={errors} />
        <TollCalculatorForm
          action="/k"
          places={storyPlaces}
          values={{ ...values, to: "bergen-lufthavn" }}
          errors={errors}
          idPrefix="k"
        />
      </>,
    );
    const link = screen.getByRole("link", { name: errors.to });
    expect(link.getAttribute("href")).toBe("#k-to");
    const select = screen.getByLabelText("Til");
    expect(select.getAttribute("aria-invalid")).toBe("true");
    expect(select.getAttribute("aria-describedby")).toContain("k-to-error");
    await expectNoAxeViolations(container);
  });

  it("names the error summary in the server HTML, before any script runs", () => {
    const doc = parse(
      renderToString(<TollCalculatorErrors idPrefix="k" errors={{ to: "Velg hvor du skal." }} />),
    );
    const summary = doc.querySelector(".ds-error-summary");
    expect(summary?.getAttribute("role")).toBe("group");
    const headingId = summary?.getAttribute("aria-labelledby") ?? "";
    expect(doc.getElementById(headingId)?.textContent).toBe(
      "Før vi kan regne ut prisen, må du rette dette:",
    );
  });
});

describe("TollCalculatorTeaser", () => {
  it("is a named region with the question, one pill into the tool and example trips", async () => {
    const { container } = render(
      <TollCalculatorTeaser
        eyebrow="Bompengekalkulator"
        heading="Hva koster turen?"
        action={{ href: "/bompengekalkulator", label: "Regn ut turen" }}
        examplesLabel="Prøv for eksempel:"
        examples={[
          { href: "/bompengekalkulator?fra=a&til=b", label: "Flesland – Bergen sentrum" },
          { href: "/bompengekalkulator?fra=c&til=d", label: "Oslo – Gardermoen" },
        ]}
        illustration={<svg aria-hidden="true" />}
      >
        Se prisen med og uten brikke.
      </TollCalculatorTeaser>,
    );
    const region = screen.getByRole("region", { name: "Hva koster turen?" });
    expect(within(region).getByRole("heading", { level: 2 }).textContent).toBe("Hva koster turen?");
    expect(within(region).getByRole("link", { name: "Regn ut turen" }).getAttribute("href")).toBe(
      "/bompengekalkulator",
    );
    const trips = within(region).getByRole("list", { name: "Prøv for eksempel:" });
    expect(
      within(trips)
        .getAllByRole("link")
        .map((a) => a.textContent),
    ).toEqual(["Flesland – Bergen sentrum", "Oslo – Gardermoen"]);
    await expectNoAxeViolations(container);
  });

  it("leaves the examples out when there are none", () => {
    render(
      <TollCalculatorTeaser
        heading="Hva koster turen?"
        action={{ href: "/k", label: "Regn ut" }}
      />,
    );
    expect(screen.queryByRole("list")).toBeNull();
  });
});

describe("TollTotal", () => {
  it("names the section by the trip and says both prices in text", async () => {
    const { container } = render(
      <TollTotal
        eyebrow="Estimat"
        route="Bergen lufthavn Flesland – Bergen sentrum"
        amount="30"
        unit="kr"
        amountLabel="med brikke og avtale"
        other="Uten avtale: 216 kr"
        meta={["4 bomstasjoner", "17 km"]}
        id="resultat"
      />,
    );
    const region = screen.getByRole("region", {
      name: "Bergen lufthavn Flesland – Bergen sentrum",
    });
    expect(region.id).toBe("resultat");
    expect(region.textContent).toContain("30 kr med brikke og avtale");
    expect(region.textContent).toContain("Uten avtale: 216 kr");
    expect(container.querySelector(".pass-signal-mark")?.getAttribute("aria-hidden")).toBe("true");
    await expectNoAxeViolations(container);
  });
});

describe("TollPassages", () => {
  it("lists the passages in order with time, price and rule chips", async () => {
    const { container } = render(
      <TollPassages passages={storyPassages} destination="Fremme ca. kl. 07:51" />,
    );
    const items = screen.getAllByRole("listitem").filter((li) => li.querySelector("h3"));
    expect(items.map((li) => li.querySelector("h3")?.textContent)).toEqual([
      "Flyplassvegen",
      "Rv580 Fritz-C-Riebers veg, mot nord",
      "Fjøsangerveien",
      "Nyebroen",
    ]);
    const third = items[2] as HTMLElement;
    expect(within(third).getByText("07:45").tagName).toBe("TIME");
    const chips = within(third).getByRole("list", { name: "Regler" });
    expect(
      within(chips)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(["Rushtid", "20 % brikkerabatt", "Timesregel: gratis"]);
    await expectNoAxeViolations(container);
  });
});

describe("RouteSketch", () => {
  it("is decoration: hidden from assistive technology, one dot per station", () => {
    const { container } = render(<RouteSketch line={storyRoute} stops={storyStops} />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelectorAll(".pass-route-sketch__stop")).toHaveLength(4);
  });

  it("draws nothing for a route without length", () => {
    const { container } = render(<RouteSketch line={[[5, 60]]} />);
    expect(container.querySelector("svg")).toBeNull();
  });
});

describe("HowWeCalculated", () => {
  it("is a native details with every rule, assumptions marked in text", async () => {
    const { container } = render(
      <HowWeCalculated open groups={storyRules} general={["Rushtid gjelder mandag til fredag."]} />,
    );
    const details = container.querySelector("details");
    expect(details?.open).toBe(true);
    expect(container.querySelector("summary")?.textContent).toBe("Slik regnet vi");
    expect(screen.getByRole("heading", { name: "Uten avtale" })).toBeTruthy();
    expect(screen.getAllByText("Antakelse")).toHaveLength(1);
    await expectNoAxeViolations(container);
  });
});

describe("TollCalculatorLayout and TollEstimateNote", () => {
  it("shows the placeholder until there is a result, with the estimate and source", async () => {
    const { container, rerender } = render(
      <TollCalculatorLayout
        head={<h1>Bompengekalkulator</h1>}
        form={<p>Skjema</p>}
        placeholder={<p>Prisen kommer her</p>}
      />,
    );
    expect(screen.getByText("Prisen kommer her")).toBeTruthy();
    rerender(
      <TollCalculatorLayout
        head={<h1>Bompengekalkulator</h1>}
        form={<p>Skjema</p>}
        placeholder={<p>Prisen kommer her</p>}
        result={
          <TollEstimateNote badge="Estimat" priceDate="Takster fra NVDB." attribution={NLOD_LINE} />
        }
      />,
    );
    expect(screen.queryByText("Prisen kommer her")).toBeNull();
    expect(screen.getByText(NLOD_LINE)).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    await expectNoAxeViolations(container);
  });
});
