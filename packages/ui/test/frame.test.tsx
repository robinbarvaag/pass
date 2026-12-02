import { render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  AudienceDoors,
  BpsFooterStrip,
  bpsCompanies,
  ContactBlock,
  EndorsementBar,
  FactCard,
  FeedbackPrompt,
  FraudCheck,
  Hero,
  LanguageSwitcher,
  LastReviewed,
  NoticeBanner,
  PrivacyNote,
  SearchAskField,
  SiteFooter,
} from "../src/frame";
import {
  ILLUSTRATION_NAMES,
  Illustration,
  type IllustrationName,
} from "../src/illustrations/illustration";
import { PrikkenIcon } from "../src/patterns/prikken-icon";
import { TASK_ILLUSTRATIONS, TaskGrid, TaskTile } from "../src/patterns/task-grid";
import { expectNoAxeViolations } from "./a11y";

describe("TaskTile (egenart)", () => {
  it("is one link with a Prikken icon and decorative signal arcs", async () => {
    const { container } = render(
      <ul>
        <li>
          <TaskTile
            href="/faktura"
            title="Jeg har fått en faktura"
            description="Hvem sendte den, og hvordan betaler du?"
            icon={<PrikkenIcon name="receipt" />}
          />
        </li>
      </ul>,
    );
    const link = screen.getByRole("link");
    expect(link.getAttribute("href")).toBe("/faktura");
    expect(within(link).getByRole("heading", { level: 3 }).textContent).toBe(
      "Jeg har fått en faktura",
    );
    expect(container.querySelector(".pass-task-tile__arcs")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    expect(container.querySelectorAll(".pass-task-tile__arcs path")).toHaveLength(3);
    await expectNoAxeViolations(container);
  });

  it("makes the first tasks top tasks with their illustration instead of the icon", async () => {
    const task = (id: string, icon: "receipt" | "map-pin" | "tag", spot: IllustrationName) => ({
      id,
      href: `/${id}`,
      title: id,
      icon: <PrikkenIcon name={icon} />,
      illustration: <Illustration name={spot} />,
    });
    const { container } = render(
      <TaskGrid
        featured={2}
        tasks={[
          task("faktura", "receipt", "faktura"),
          task("postnummer", "map-pin", "postnummer"),
          task("brikke", "tag", "brikke"),
        ]}
      />,
    );
    const items = [...container.querySelectorAll(".pass-task-grid > li")];
    expect(items.map((li) => li.hasAttribute("data-featured"))).toEqual([true, true, false]);
    // Top task: illustration, no icon and no corner arcs (the illustration lights its own signal).
    expect(items[0]?.querySelector(".pass-task-tile__spot svg")).not.toBeNull();
    expect(items[0]?.querySelector(".pass-task-tile__icon")).toBeNull();
    expect(items[0]?.querySelector(".pass-task-tile__arcs")).toBeNull();
    // Other tasks keep the icon and never show the illustration.
    expect(items[2]?.querySelector(".pass-task-tile__icon")).not.toBeNull();
    expect(items[2]?.querySelector(".pass-task-tile__spot")).toBeNull();
    expect(screen.getAllByRole("link")).toHaveLength(3);
    await expectNoAxeViolations(container);
  });

  it("maps every illustrated task icon to an existing illustration", () => {
    for (const spot of Object.values(TASK_ILLUSTRATIONS)) {
      expect(ILLUSTRATION_NAMES).toContain(spot);
    }
  });

  it("marks a fallback-language tile with lang and hreflang (WCAG 3.1.2)", () => {
    render(<TaskTile href="/faktura" title="Jeg har fått en faktura" lang="nb" />);
    const link = screen.getByRole("link");
    expect(link.getAttribute("lang")).toBe("nb");
    expect(link.getAttribute("hreflang")).toBe("nb");
  });

  it("keeps heading and text in a div, never a span (valid HTML in the server output)", () => {
    const html = renderToString(<TaskTile href="/a" title="Tittel" description="Tekst" />);
    expect(html).toContain('<div class="pass-task-tile__text">');
    expect(html).not.toMatch(/<span[^>]*>\s*<h3/);
  });
});

describe("Hero", () => {
  it("names its region with the h1 and hides the default illustration", async () => {
    const { container } = render(
      <Hero>
        <SearchAskField />
      </Hero>,
    );
    const region = screen.getByRole("region", { name: "Hva skal du gjøre?" });
    expect(within(region).getByRole("heading", { level: 1 })).toBeTruthy();
    expect(screen.getByText("Bompenger i Norge")).toBeTruthy();
    expect(container.querySelector(".pass-hero__visual")?.getAttribute("aria-hidden")).toBe("true");
    expect(region.querySelector("search form")?.getAttribute("method")).toBe("get");
    await expectNoAxeViolations(container);
  });

  it("has one h1, decorative arcs and the contact link in the same DOM for both widths", async () => {
    const { container } = render(
      <Hero
        contact={{
          href: "/kontakt",
          label: "Hvem skal jeg kontakte?",
          description: "Svar på et par spørsmål",
        }}
      >
        <SearchAskField variant="pill" action="/en/sok" />
      </Hero>,
    );
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(container.querySelector(".pass-hero__arcs")?.getAttribute("aria-hidden")).toBe("true");
    const contact = screen.getByRole("link", { name: /Hvem skal jeg kontakte\?/ });
    expect(contact.getAttribute("href")).toBe("/kontakt");
    expect(contact.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector("search form")?.getAttribute("action")).toBe("/en/sok");
    await expectNoAxeViolations(container);
  });

  it("leaves out the contact link when none is given", () => {
    const { container } = render(<Hero />);
    expect(container.querySelector(".pass-hero__contact")).toBeNull();
  });

  it("exposes given media to assistive technology", () => {
    const { container } = render(
      <Hero media={<img src="/vei.jpg" alt="Vei langs en fjord" />} heading="Hei" />,
    );
    expect(container.querySelector(".pass-hero__visual")?.hasAttribute("aria-hidden")).toBe(false);
    expect(screen.getByRole("img", { name: "Vei langs en fjord" })).toBeTruthy();
  });
});

describe("AudienceDoors", () => {
  it("renders the four official audiences as links under a heading", async () => {
    const { container } = render(<AudienceDoors />);
    const region = screen.getByRole("region", { name: "Gjelder det deg?" });
    const links = within(region).getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual([
      "/privatperson",
      "/bedrift",
      "/utenlandsk-bilist",
      "/fritak",
    ]);
    expect(links[0]?.textContent).toContain("Privatperson");
    await expectNoAxeViolations(container);
  });

  it("marks the English and Polish greeting with their languages", () => {
    const { container } = render(<AudienceDoors />);
    expect(container.querySelector('[lang="en"]')?.textContent).toBe("Driving in Norway");
    expect(container.querySelector('[lang="pl"]')?.textContent).toBe("Jazda po Norwegii");
  });
});

describe("SearchAskField", () => {
  it("is a labelled GET search form that works without JavaScript", async () => {
    const { container } = render(<SearchAskField defaultValue="leiebil" />);
    // jsdom does not map <search> to role=search yet; browsers do.
    const form = container.querySelector("search > form");
    expect(form?.getAttribute("method")).toBe("get");
    expect(form?.getAttribute("action")).toBe("/sok");
    const input = screen.getByRole("searchbox", { name: "Søk eller spør" });
    expect(input.getAttribute("name")).toBe("q");
    expect((input as HTMLInputElement).value).toBe("leiebil");
    expect(screen.getByRole("button", { name: "Søk" }).getAttribute("type")).toBe("submit");
    await expectNoAxeViolations(container);
  });

  it("wires label and privacy hint in server HTML", () => {
    const doc = new DOMParser().parseFromString(
      renderToString(<SearchAskField action="/en/search" />),
      "text/html",
    );
    const input = doc.querySelector('input[name="q"]');
    expect(doc.querySelector(`label[for="${input?.id}"]`)?.textContent).toBe("Søk eller spør");
    const hint = doc.getElementById(input?.getAttribute("aria-describedby") ?? "");
    expect(hint?.textContent).toContain("personopplysninger");
  });

  it("puts the button inside the pill and keeps «Søk» as its name", async () => {
    const { container } = render(
      <SearchAskField variant="pill" hint="Ikke skriv fødselsnummer her." />,
    );
    expect(container.querySelector("search")?.dataset.variant).toBe("pill");
    const row = container.querySelector(".pass-search-ask__row");
    expect(row?.querySelector('input[type="search"]')).not.toBeNull();
    expect(row?.querySelector('button[type="submit"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "Søk" })).toBeTruthy();
    const input = screen.getByRole("searchbox", { name: "Søk eller spør" });
    const hintIds = input.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(hintIds.map((id) => document.getElementById(id)?.textContent)).toContain(
      "Ikke skriv fødselsnummer her.",
    );
    expect(input.getAttribute("placeholder")).toBe("F.eks. «faktura uten brikke» eller «leiebil»");
    await expectNoAxeViolations(container);
  });
});

describe("NoticeBanner", () => {
  it("says the tone in words and links onward", async () => {
    const { container } = render(
      <NoticeBanner
        tone="warning"
        heading="Falske SMS-er om bompenger"
        link={{ href: "/svindel", label: "Slik kjenner du igjen svindel" }}
      >
        Det går falske meldinger om ubetalt bompenge-faktura.
      </NoticeBanner>,
    );
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading.textContent).toBe("Advarsel: Falske SMS-er om bompenger");
    expect(container.querySelector(".ds-alert")?.getAttribute("data-color")).toBe("warning");
    expect(screen.getByRole("link").getAttribute("href")).toBe("/svindel");
    await expectNoAxeViolations(container);
  });

  it("puts the tone in the text when there is no heading", () => {
    render(<NoticeBanner tone="danger">Bomstasjonen er stengt.</NoticeBanner>);
    expect(screen.getByText(/Bomstasjonen er stengt/).textContent).toBe(
      "Viktig: Bomstasjonen er stengt.",
    );
  });

  it("takes rich text without nesting paragraphs, and translated tone labels", async () => {
    const html = renderToString(
      <NoticeBanner tone="info" labels={{ info: "Information:" }}>
        <p>The toll station is closed.</p>
        <p>Use the detour.</p>
      </NoticeBanner>,
    );
    expect(html).not.toMatch(/<p[^>]*>(?:(?!<\/p>).)*<p/);
    const { container } = render(
      <NoticeBanner tone="info" labels={{ info: "Information:" }}>
        <p>The toll station is closed.</p>
      </NoticeBanner>,
    );
    expect(container.querySelector(".pass-notice__body")?.textContent).toBe(
      "Information: The toll station is closed.",
    );
    await expectNoAxeViolations(container);
  });
});

describe("trust patterns", () => {
  it("FraudCheck explains and links to the fraud guide", async () => {
    const { container } = render(<FraudCheck />);
    const box = screen.getByRole("complementary", { name: "Er dette svindel?" });
    expect(within(box).getByText(/aldri krav om betaling på SMS/)).toBeTruthy();
    expect(within(box).getByRole("link").getAttribute("href")).toBe("/svindel");
    await expectNoAxeViolations(container);
  });

  it("LastReviewed writes the date in words and machine-readable", () => {
    const { container } = render(<LastReviewed date="2026-12-01" by="Ferde" />);
    expect(container.textContent).toBe("Sist kontrollert 1. desember 2026 av Ferde");
    expect(container.querySelector("time")?.getAttribute("dateTime")).toBe("2026-12-01");
  });

  it("LastReviewed follows the locale", () => {
    const { container } = render(
      <LastReviewed
        date="2026-12-01"
        locale="en-GB"
        labels={{ prefix: "Last checked", by: "by" }}
        by="Ferde"
      />,
    );
    expect(container.textContent).toBe("Last checked 1 December 2026 by Ferde");
  });

  it("PrivacyNote hides its icon and keeps the text", async () => {
    const { container } = render(<PrivacyNote />);
    expect(screen.getByText(/Vi lagrer ikke postnummeret ditt/)).toBeTruthy();
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    await expectNoAxeViolations(container);
  });

  it("FeedbackPrompt is a GET form with yes/no and no identity", async () => {
    const { container } = render(<FeedbackPrompt page="/faktura" />);
    const form = container.querySelector("form");
    expect(form?.getAttribute("method")).toBe("get");
    expect(screen.getByRole("group", { name: "Fant du det du lette etter?" })).toBeTruthy();
    const yes = screen.getByRole("button", { name: "Ja" });
    expect([yes.getAttribute("name"), yes.getAttribute("value")]).toEqual(["svar", "ja"]);
    expect(screen.getByRole("button", { name: "Nei" }).getAttribute("value")).toBe("nei");
    const fields = Array.from(form?.querySelectorAll("input") ?? []).map((i) => i.name);
    expect(fields).toEqual(["side"]);
    await expectNoAxeViolations(container);
  });

  it("FeedbackPrompt thanks after answering", () => {
    render(<FeedbackPrompt page="/faktura" answered />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText(/Takk for svaret/)).toBeTruthy();
  });
});

describe("LanguageSwitcher", () => {
  it("links each language with lang, hreflang and marks the current one", async () => {
    const { container } = render(
      <LanguageSwitcher
        current="nb"
        hrefs={{ nb: "/", en: "/en", es: "/es", de: "/de", pl: "/pl" }}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Språk / Language" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((a) => a.getAttribute("hreflang"))).toEqual(["nb", "en", "es", "de", "pl"]);
    expect(links.map((a) => a.getAttribute("lang"))).toEqual(["nb", "en", "es", "de", "pl"]);
    expect(links[0]?.getAttribute("aria-current")).toBe("true");
    expect(links.filter((a) => a.hasAttribute("aria-current"))).toHaveLength(1);
    expect(within(nav).getByRole("link", { name: "Polski" }).getAttribute("href")).toBe("/pl");
    await expectNoAxeViolations(container);
  });

  it("leaves out languages this page is not translated to", () => {
    render(<LanguageSwitcher current="pl" hrefs={{ nb: "/", en: "/en" }} />);
    expect(screen.getAllByRole("link").map((a) => a.textContent)).toEqual([
      "Norsk",
      "English",
      "Polski",
    ]);
  });
});

describe("brand architecture", () => {
  const companies = bpsCompanies("/logo");

  it("EndorsementBar puts the company first and AutoPASS in the corner", async () => {
    const ferde = companies.find((c) => c.id === "ferde");
    if (!ferde) throw new Error("ferde missing");
    const { container } = render(
      <EndorsementBar company={ferde} autopassLogoSrc="/autopass.svg" />,
    );
    const images = screen.getAllByRole("img");
    expect(images.map((i) => i.getAttribute("alt"))).toEqual(["Ferde", "AutoPASS"]);
    expect(screen.getByText("Bompengeselskap i AutoPASS-samarbeidet")).toBeTruthy();
    expect(container.querySelector(".pass-endorsement")?.getAttribute("data-color")).toBe("ferde");
    await expectNoAxeViolations(container);
  });

  it("BpsFooterStrip links all five companies by name", async () => {
    const { container } = render(<BpsFooterStrip companies={companies} />);
    const links = screen.getAllByRole("link");
    expect(
      links.map((a) => a.textContent || within(a).getByRole("img").getAttribute("alt")),
    ).toEqual(["Fjellinjen", "Vegfinans", "Ferde", "Vegamot", "Bompengeselskap Nord"]);
    expect(screen.getByRole("link", { name: "Ferde" }).getAttribute("href")).toBe(
      "https://www.ferde.no",
    );
    expect(screen.getByRole("img", { name: "Vegamot" }).getAttribute("src")).toBe(
      "/logo/vegamot.png",
    );
    await expectNoAxeViolations(container);
  });
});

describe("ContactBlock", () => {
  it("names the contact and links phone and e-mail", async () => {
    const { container } = render(
      <ContactBlock
        name="Ferde kundeservice"
        description="Faktura uten avtale i Agder og Vestland"
        phone="51 00 00 00"
        hours="hverdager 08–15.30"
        email="post@ferde.no"
        link={{ href: "https://www.ferde.no/kontakt", label: "Kontaktskjema hos Ferde" }}
        color="ferde"
      />,
    );
    const region = screen.getByRole("region", { name: "Ferde kundeservice" });
    expect(region.getAttribute("data-color")).toBe("ferde");
    expect(within(region).getByRole("link", { name: "51 00 00 00" }).getAttribute("href")).toBe(
      "tel:51000000",
    );
    expect(within(region).getByRole("link", { name: "post@ferde.no" }).getAttribute("href")).toBe(
      "mailto:post@ferde.no",
    );
    expect(within(region).getByText("Telefon")).toBeTruthy();
    await expectNoAxeViolations(container);
  });
});

describe("FactCard", () => {
  it("makes the fact the heading and links onward", async () => {
    const { container } = render(
      <FactCard
        eyebrow="Spar med avtale"
        fact="20 % rabatt med brikke"
        action={{ href: "/brikke", label: "Skaff brikke og avtale" }}
      >
        Personbiler med brikke og avtale får 20 % rabatt.
      </FactCard>,
    );
    const region = screen.getByRole("region", { name: "20 % rabatt med brikke" });
    expect(region.dataset.tone).toBe("navy");
    expect(within(region).getByRole("link").getAttribute("href")).toBe("/brikke");
    expect(container.querySelector(".pass-fact__arcs")?.getAttribute("aria-hidden")).toBe("true");
    await expectNoAxeViolations(container);
  });

  it("draws no arcs on light surfaces", () => {
    const { container } = render(<FactCard tone="sand" fact="Avtalen følger ikke bilen" />);
    expect(container.querySelector(".pass-fact__arcs")).toBeNull();
  });
});

describe("SiteFooter", () => {
  it("has link groups, privacy line, languages and the BPS strip", async () => {
    const { container } = render(
      <SiteFooter
        groups={[
          {
            id: "om",
            heading: "Om autopass.no",
            links: [
              { href: "/personvern", label: "Personvern" },
              { href: "/tilgjengelighet", label: "Tilgjengelighetserklæring" },
            ],
          },
        ]}
        language={{ current: "nb", hrefs: { en: "/en" } }}
        companies={bpsCompanies()}
      />,
    );
    expect(screen.getByRole("contentinfo")).toBeTruthy();
    const nav = screen.getByRole("navigation", { name: "Bunnmeny" });
    expect(within(nav).getByRole("link", { name: "Personvern" })).toBeTruthy();
    expect(screen.getByText(/Vi bruker ikke informasjonskapsler/)).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Språk / Language" })).toBeTruthy();
    expect(screen.getAllByRole("img")).toHaveLength(5);
    await expectNoAxeViolations(container);
  });
});
