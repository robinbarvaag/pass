import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { type NavGroup, SiteNavigation } from "../src";
import { expectNoAxeViolations } from "./a11y";

const groups: NavGroup[] = [
  {
    id: "faktura",
    label: "Faktura og betaling",
    links: [
      {
        href: "/faktura",
        label: "Forstå fakturaen",
        description: "Hva står på den, og hvem sendte den?",
      },
      { href: "/faktura/betal", label: "Betal en faktura" },
    ],
  },
  {
    id: "fritak",
    label: "Fritak og rabatter",
    links: [{ href: "/fritak/finn-bompengeselskap", label: "Finn ditt bompengeselskap" }],
  },
];

describe("SiteNavigation (DSA-001)", () => {
  it("opens a panel of links from its trigger and marks the current page", async () => {
    const user = userEvent.setup();
    const { container } = render(<SiteNavigation groups={groups} currentHref="/faktura/betal" />);
    const nav = screen.getByRole("navigation", { name: "Hovedmeny" });
    const trigger = within(nav).getByRole("button", { name: "Faktura og betaling" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const current = await screen.findByRole("link", { name: "Betal en faktura" });
    expect(current.getAttribute("aria-current")).toBe("page");
    await expectNoAxeViolations(container);
  });

  it("shows the search link with its name first among the actions, outside the drawer", async () => {
    const { container } = render(
      <SiteNavigation
        groups={groups}
        search={{ href: "/sok", label: "Søk" }}
        actions={<a href="/kontakt">Hvem skal jeg kontakte?</a>}
      />,
    );
    const links = within(container.querySelector(".pass-nav__actions") as HTMLElement).getAllByRole(
      "link",
    );
    expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["Søk", "/sok"],
      ["Hvem skal jeg kontakte?", "/kontakt"],
    ]);
    // The magnifier is decoration; the word carries the name.
    expect(links[0]?.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    await expectNoAxeViolations(container);
  });

  it("opens the mobile menu as a dialog with every group, and Escape returns focus", async () => {
    const user = userEvent.setup();
    render(<SiteNavigation groups={groups} />);
    const menuButton = screen.getByRole("button", { name: "Meny" });

    await user.click(menuButton);
    const dialog = await screen.findByRole("dialog", { name: "Meny" });
    expect(within(dialog).getByRole("heading", { name: "Fritak og rabatter" })).toBeTruthy();
    expect(
      within(dialog).getByRole("link", { name: "Finn ditt bompengeselskap" }).getAttribute("href"),
    ).toBe("/fritak/finn-bompengeselskap");
    expect(within(dialog).getByRole("button", { name: "Lukk menyen" })).toBeTruthy();

    await act(async () => {
      await user.keyboard("{Escape}");
    });
    await vi.waitFor(() => expect(document.activeElement).toBe(menuButton));
  });
});
