import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrandMark } from "../src";
import { expectNoAxeViolations } from "./a11y";

describe("BrandMark («AutoPASS i hjørnet»)", () => {
  it("links home with the name «autopass.no – til forsiden»", async () => {
    const { container } = render(<BrandMark href="/" />);
    const link = screen.getByRole("link", { name: "autopass.no – til forsiden" });
    expect(link.getAttribute("href")).toBe("/");
    // The name comes from the visible text, not aria-label (WCAG 2.5.3, axe label-content-name).
    expect(link.hasAttribute("aria-label")).toBe(false);
    expect(link.textContent).toContain("Drevet av de regionale bompengeselskapene");
    await expectNoAxeViolations(container);
  });

  it("inlines the logo as decoration with the original geometry", () => {
    const { container } = render(<BrandMark href="/" />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(svg?.getAttribute("viewBox")).toBe("0 0 48 77");
    // The plate and 12 shapes of «auto», «PASS», the dot and the three arcs.
    expect(svg?.querySelectorAll("path")).toHaveLength(13);
    expect(svg?.querySelector("[fill]")).toBeNull();
  });

  it("takes the label, tagline and language of another locale", () => {
    render(
      <BrandMark
        href="/en"
        homeLabel="home"
        tagline="Run by the regional toll road companies"
        lang="en"
      />,
    );
    const link = screen.getByRole("link", { name: "autopass.no – home" });
    expect(link.getAttribute("lang")).toBe("en");
    expect(link.textContent).toContain("Run by the regional toll road companies");
  });
});
