import { Button } from "@digdir/designsystemet-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BrandMark } from "../../frame/brand-mark";
import { LanguageSwitcher } from "../../frame/language-switcher";
import { NoticeBanner } from "../../frame/notice-banner";
import { OfficialBar } from "../../patterns/official-bar";
import { type NavGroup, SiteNavigation, type SiteNavigationProps } from "./site-navigation";

const groups: NavGroup[] = [
  {
    id: "faktura",
    label: "Faktura og betaling",
    icon: "receipt",
    shortcut: { href: "/faktura", label: "Jeg har fått en faktura" },
    links: [
      {
        href: "/faktura/betale",
        label: "Betale faktura",
        description: "Frister og betalingsmåter",
      },
      { href: "/faktura/purring", label: "Purring og inkasso" },
      {
        href: "/svindel",
        label: "Er dette svindel?",
        description: "Slik kjenner du igjen falske krav",
      },
    ],
  },
  {
    id: "brikke",
    label: "Brikke og avtale",
    icon: "tag",
    shortcut: { href: "/brikke-og-avtale", label: "Skaff brikke og avtale" },
    links: [
      { href: "/utstedere", label: "Godkjente utstedere" },
      {
        href: "/kjopt-eller-solgt-bil",
        label: "Kjøpt eller solgt bil",
        description: "Avtalen følger ikke bilen",
      },
      { href: "/leiebil", label: "Leiebil og leasing" },
    ],
  },
  {
    id: "fritak",
    label: "Fritak og rabatter",
    icon: "wheelchair",
    shortcut: { href: "/fritak", label: "Søk fritak" },
    links: [
      { href: "/rabatter", label: "Rabatter", description: "Med avtale, el og hydrogen" },
      {
        href: "/bompengekalkulator",
        label: "Bompengekalkulator",
        description: "Se hva turen koster, med og uten brikke og avtale",
      },
    ],
  },
  {
    id: "klage",
    label: "Klage",
    icon: "scale",
    shortcut: { href: "/klage", label: "Klag på passering eller faktura" },
    links: [{ href: "/klage/rettigheter", label: "Dine rettigheter" }],
  },
  {
    id: "utenlandsk",
    label: "Utenlandsk bilist",
    icon: "globe",
    shortcut: { href: "/utenlandsk", label: "Kjøre i Norge med utenlandsk bil" },
    links: [
      { href: "/en/driving-in-norway", label: "Driving in Norway", lang: "en" },
      { href: "/pl/jazda-po-norwegii", label: "Jazda po Norwegii", lang: "pl" },
      { href: "/de/fahren-in-norwegen", label: "Fahren in Norwegen", lang: "de" },
    ],
  },
];

const hrefs = { nb: "/", en: "/en", es: "/es", de: "/de", pl: "/pl" };

const args: SiteNavigationProps = {
  groups,
  search: { href: "/sok", label: "Søk" },
  language: {
    label: "Velg språk",
    current: "Norsk",
    content: <LanguageSwitcher current="nb" hrefs={hrefs} label="Velg språk" />,
  },
  actions: (
    <Button asChild data-size="sm">
      <a href="/hvem-skal-jeg-kontakte">Hvem skal jeg kontakte?</a>
    </Button>
  ),
};

// The top of every page as apps/web renders it: official bar, header row and a global notice,
// all in .pass-container, so they share the page's left edge.
function Header(props: SiteNavigationProps & { notice?: boolean }) {
  const { notice, ...navigation } = props;
  return (
    <header>
      <OfficialBar />
      <div className="pass-header">
        <div className="pass-container pass-header-bar">
          <BrandMark href="/" />
          <SiteNavigation {...navigation} />
        </div>
      </div>
      {notice ? (
        <div className="pass-container" style={{ paddingBlock: "var(--ds-size-3)" }}>
          <NoticeBanner tone="warning">
            AutoPASS sender ikke ut SMS-meldinger med betalingskrav.
          </NoticeBanner>
        </div>
      ) : null}
    </header>
  );
}

const meta = {
  title: "Mønstre/Ramme/SiteNavigation",
  component: SiteNavigation,
  args,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Hovedmenyen (S7) er gruppert etter oppgaver, ikke etter hvem som eier innholdet. På desktop åpner hver gruppe et panel: gruppen med Prikken-ikon og én fremhevet «Snarvei» til oppgaven (Rett vei: oppgaven først), og de andre lenkene med korte hint. Under 1024 px ligger gruppene i en skuff bak «Meny»-pillen. «Søk», «Hvem skal jeg kontakte?» og språkpillen («Norsk») står alltid synlig. Uten JavaScript er alt vanlige <details> og lenker. Legg BrandMark og SiteNavigation i et element med `pass-container pass-header-bar`: da tar delene plass i headerens rutenett. Avvik DSA-001: Designsystemet har ingen nettstedsnavigasjon, så oppførselen kommer fra ui-sdk (NavigationMenu, Drawer, Popover) og stilen bare fra --ds-*-tokens.",
      },
    },
  },
  render: (props) => <Header {...props} />,
} satisfies Meta<typeof SiteNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: "desktop", isRotated: false } },
};

export const MedVarsel: Story = {
  render: (props) => <Header {...props} notice />,
  globals: { viewport: { value: "desktop", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Den offisielle linjen, headeren og et globalt varsel står i samme container og starter på samme venstrekant som innholdet.",
      },
    },
  },
};

export const AktivSide: Story = {
  args: { currentHref: "/rabatter" },
  globals: { viewport: { value: "desktop", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story: "Siden du står på er merket med aria-current i panelet og i mobilskuffen.",
      },
    },
  },
};

export const Nettbrett: Story = {
  globals: { viewport: { value: "nettbrett", isRotated: false } },
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil", isRotated: false } },
};

export const UtenHeader: Story = {
  render: (props) => (
    <div style={{ padding: "var(--ds-size-4)" }}>
      <SiteNavigation {...props} />
    </div>
  ),
  globals: { viewport: { value: "desktop", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story: "Alene, uten header-rutenettet: delene står på én rad og bryter ved behov.",
      },
    },
  },
};
