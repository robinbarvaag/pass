import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { type NavGroup, SiteNavigation, type SiteNavigationProps } from "../src";
import { expectNoAxeViolations } from "./a11y";

const groups: NavGroup[] = [
  {
    id: "faktura",
    label: "Faktura og betaling",
    icon: "receipt",
    shortcut: { href: "/faktura", label: "Jeg har fått en faktura" },
    links: [
      {
        href: "/faktura/betal",
        label: "Betal en faktura",
        description: "Frister og betalingsmåter",
      },
      { href: "/faktura/purring", label: "Purring og inkasso" },
    ],
  },
  {
    id: "fritak",
    label: "Fritak og rabatter",
    icon: "wheelchair",
    links: [{ href: "/fritak/finn-bompengeselskap", label: "Finn ditt bompengeselskap" }],
  },
];

const full: SiteNavigationProps = {
  groups,
  search: { href: "/sok", label: "Søk" },
  actions: <a href="/kontakt">Hvem skal jeg kontakte?</a>,
  language: {
    label: "Velg språk",
    current: "Norsk",
    content: (
      <ul>
        <li>
          <a href="/en" lang="en">
            English
          </a>
        </li>
      </ul>
    ),
  },
};

const press = async (user: ReturnType<typeof userEvent.setup>, keys: string) => {
  await act(async () => {
    await user.keyboard(keys);
  });
};

describe("SiteNavigation (DSA-001): desktop disclosure navigation", () => {
  it("opens a group's panel with its «Snarvei», hints and the current page", async () => {
    const user = userEvent.setup();
    const { container } = render(<SiteNavigation groups={groups} currentHref="/faktura/betal" />);
    const nav = screen.getByRole("navigation", { name: "Hovedmeny" });
    const trigger = within(nav).getByRole("button", { name: "Faktura og betaling" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const shortcut = await screen.findByRole("link", { name: /Snarvei\s*Jeg har fått en faktura/ });
    expect(shortcut.getAttribute("href")).toBe("/faktura");
    expect(shortcut.className).toContain("pass-nav__shortcut");
    const current = screen.getByRole("link", { name: /Betal en faktura/ });
    expect(current.getAttribute("aria-current")).toBe("page");
    expect(current.textContent).toContain("Frister og betalingsmåter");
    await expectNoAxeViolations(container);
  });

  it("opens from the keyboard, moves into the panel and closes on Escape", async () => {
    const user = userEvent.setup();
    render(<SiteNavigation groups={groups} />);
    const trigger = screen.getByRole("button", { name: "Faktura og betaling" });
    trigger.focus();

    await press(user, "{Enter}");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(trigger);

    await press(user, "{Tab}");
    expect(document.activeElement?.getAttribute("href")).toBe("/faktura");

    await press(user, "{Escape}");
    await vi.waitFor(() => expect(trigger.getAttribute("aria-expanded")).toBe("false"));
    expect(document.activeElement).toBe(trigger);
  });

  it("moves between the groups with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<SiteNavigation groups={groups} />);
    const first = screen.getByRole("button", { name: "Faktura og betaling" });
    first.focus();
    await press(user, "{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Fritak og rabatter" }));
  });
});

describe("SiteNavigation (DSA-001): tools", () => {
  it("shows «Søk», the contact action and the language pill in that order", async () => {
    const { container } = render(<SiteNavigation {...full} />);
    const tools = container.querySelector(".pass-nav__tools") as HTMLElement;
    const links = within(tools).getAllByRole("link");
    expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["Søk", "/sok"],
      ["Hvem skal jeg kontakte?", "/kontakt"],
    ]);
    // The magnifier is decoration; the word carries the name.
    expect(links[0]?.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    // The visible «Norsk» is part of the name (WCAG 2.5.3).
    expect(screen.getByRole("button", { name: "Velg språk: Norsk" })).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("opens the language list as a dialog and Escape returns focus to the pill", async () => {
    const user = userEvent.setup();
    render(<SiteNavigation {...full} />);
    const pill = screen.getByRole("button", { name: "Velg språk: Norsk" });

    await user.click(pill);
    const dialog = await screen.findByRole("dialog", { name: "Velg språk" });
    expect(within(dialog).getByRole("link", { name: "English" }).getAttribute("href")).toBe("/en");
    await expectNoAxeViolations(document.body);

    await press(user, "{Escape}");
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(pill);
  });
});

describe("SiteNavigation (DSA-001): mobile drawer", () => {
  it("opens a modal dialog with every group, traps focus, and Escape returns focus", async () => {
    const user = userEvent.setup();
    render(<SiteNavigation {...full} />);
    const menuButton = screen.getByRole("button", { name: "Meny" });

    await user.click(menuButton);
    const dialog = await screen.findByRole("dialog", { name: "Meny" });
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(within(dialog).getByRole("heading", { name: "Fritak og rabatter" })).toBeTruthy();
    expect(
      within(dialog).getByRole("link", { name: "Finn ditt bompengeselskap" }).getAttribute("href"),
    ).toBe("/fritak/finn-bompengeselskap");
    expect(
      within(dialog).getByRole("link", { name: /Snarvei\s*Jeg har fått en faktura/ }),
    ).toBeTruthy();
    await vi.waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));

    // Tab and Shift+Tab never leave the drawer.
    for (let n = 0; n < 8; n++) {
      await press(user, "{Tab}");
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
    await press(user, "{Shift>}{Tab}{/Shift}");
    expect(dialog.contains(document.activeElement)).toBe(true);
    await expectNoAxeViolations(document.body);

    await press(user, "{Escape}");
    await vi.waitFor(() => expect(document.activeElement).toBe(menuButton));
  });

  it("closes from its close button", async () => {
    const user = userEvent.setup();
    render(<SiteNavigation groups={groups} />);
    await user.click(screen.getByRole("button", { name: "Meny" }));
    const dialog = await screen.findByRole("dialog", { name: "Meny" });
    await user.click(within(dialog).getByRole("button", { name: "Lukk menyen" }));
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});

describe("SiteNavigation (DSA-001): without JavaScript", () => {
  it("renders every group, the menu and the languages as <details> with plain links", () => {
    const html = renderToString(<SiteNavigation {...full} currentHref="/faktura/betal" />);
    const host = document.createElement("div");
    host.innerHTML = html;

    const summaries = [...host.querySelectorAll("summary")].map((s) => s.textContent);
    expect(summaries).toEqual([
      "Faktura og betaling",
      "Fritak og rabatter",
      "Velg språk: Norsk",
      "Meny",
    ]);
    // Only one desktop panel open at a time: the group <details> share a name.
    const names = [...host.querySelectorAll(".pass-nav__groups details")].map((d) =>
      d.getAttribute("name"),
    );
    expect(new Set(names).size).toBe(1);
    expect(names[0]).toBeTruthy();
    // No ui-sdk buttons that need a script.
    expect(host.querySelector("button")).toBeNull();
    const links = [...host.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(links).toContain("/faktura");
    expect(links).toContain("/fritak/finn-bompengeselskap");
    expect(links).toContain("/en");
    expect(host.querySelector('a[aria-current="page"]')?.getAttribute("href")).toBe(
      "/faktura/betal",
    );
  });

  it("has no axe violations", async () => {
    const host = document.createElement("div");
    host.innerHTML = renderToString(<SiteNavigation {...full} />);
    document.body.append(host);
    await expectNoAxeViolations(host);
    host.remove();
  });
});
