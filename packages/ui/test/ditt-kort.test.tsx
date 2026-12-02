import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ActorCard, HandoffNotice, PostcodeField, QuestionStep } from "../src";
import { expectNoAxeViolations } from "./a11y";

// S2–S3 as in Postnr.dc.html and Kort.dc.html: the card carries the page's h1, the way onward is
// one button with the notice under it, and the postcode step has a large stacked field.

describe("ActorCard on Ditt kort", () => {
  const props = {
    name: "Ferde",
    title: "Ferde kan hjelpe deg",
    headingLevel: 1 as const,
    color: "ferde" as const,
    reason: "Du er folkeregistrert i Bergen kommune.",
    prepare: ["Gyldig parkeringstillatelse", "Brukeravtale med en utsteder"],
    action: {
      href: "https://www.ferde.no/",
      label: "Søk fritak hos Ferde",
      destination: "ferde.no",
    },
    wrongCompanyHref: "/finn-bompengeselskap",
    logo: <img src="/ferde.png" alt="Ferde" />,
  };

  it("uses the title as the page's h1 and names the region by it", async () => {
    const { container } = render(<ActorCard {...props} />);
    const card = screen.getByRole("region", { name: "Ferde kan hjelpe deg" });
    expect(within(card).getByRole("heading", { level: 1 }).textContent).toBe(props.title);
    // «Hvorfor» and «Dette trenger du» move down one level with it.
    expect(within(card).getAllByRole("heading", { level: 2 })).toHaveLength(2);
    expect(within(card).getByRole("img", { name: "Ferde" })).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("says where the button leaves to once, without a second icon", () => {
    render(<ActorCard {...props} />);
    const notice = screen.getByText(/Du forlater autopass.no og går til ferde.no/);
    const paragraph = notice.closest(".pass-handoff");
    expect(paragraph?.getAttribute("data-icon")).toBe("none");
    expect(paragraph?.querySelector("svg")).toBeNull();
    // The external-link icon sits in the button itself and is hidden from the name.
    const link = screen.getByRole("link", { name: "Søk fritak hos Ferde" });
    expect(link.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("takes the leaving notice in the page's language", () => {
    render(
      <ActorCard
        {...props}
        action={{ ...props.action, notice: "You are leaving autopass.no and going to ferde.no." }}
      />,
    );
    expect(screen.getByText("You are leaving autopass.no and going to ferde.no.")).toBeTruthy();
    expect(screen.queryByText(/Du forlater/)).toBeNull();
  });

  it("keeps the name as the heading when no title is given", () => {
    const { title: _title, ...rest } = props;
    render(<ActorCard {...rest} headingLevel={2} />);
    expect(screen.getByRole("heading", { level: 2, name: "Ferde" })).toBeTruthy();
  });
});

describe("HandoffNotice", () => {
  it("shows the icon by default", () => {
    const { container } = render(<HandoffNotice destination="ferde.no" />);
    expect(container.querySelector("svg")).not.toBeNull();
    expect(container.querySelector(".pass-handoff")?.hasAttribute("data-icon")).toBe(false);
  });
});

describe("PostcodeField stacked", () => {
  it("marks the variant and points the button onward", async () => {
    const { container } = render(
      <PostcodeField action="/finn-bompengeselskap" variant="stacked" submitLabel="Vis" />,
    );
    expect(container.querySelector("form")?.dataset.variant).toBe("stacked");
    const button = screen.getByRole("button", { name: "Vis" });
    // Label first, arrow after it (Postnr.dc.html).
    expect(button.firstChild?.textContent).toBe("Vis");
    await expectNoAxeViolations(container);
  });

  it("is inline by default", () => {
    const { container } = render(<PostcodeField action="/x" />);
    expect(container.querySelector("form")?.dataset.variant).toBe("inline");
  });
});

describe("QuestionStep tiles", () => {
  it("marks every option as a tile", () => {
    const { container } = render(
      <QuestionStep
        name="avtale"
        question="Har du avtale?"
        action="/kontakt"
        options={[
          { value: "ja", label: "Ja" },
          { value: "nei", label: "Nei" },
        ]}
      />,
    );
    expect(container.querySelectorAll(".pass-choice")).toHaveLength(2);
  });
});
