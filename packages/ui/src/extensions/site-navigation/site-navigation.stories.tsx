import { Button } from "@digdir/designsystemet-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type NavGroup, SiteNavigation } from "./site-navigation";

const groups: NavGroup[] = [
  {
    id: "faktura",
    label: "Faktura og betaling",
    links: [
      {
        href: "/faktura",
        label: "Jeg har fått en faktura",
        description: "Hvem sendte den, og hvordan betaler du?",
      },
      {
        href: "/faktura/betale",
        label: "Betale faktura",
        description: "Frister og betalingsmåter",
      },
      { href: "/faktura/purring", label: "Purring og inkasso" },
      { href: "/svindel", label: "Er dette svindel?" },
    ],
  },
  {
    id: "brikke",
    label: "Brikke og avtale",
    links: [
      {
        href: "/brikke-og-avtale",
        label: "Skaff brikke og avtale",
        description: "Spar opptil 20 % på passeringene",
      },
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
    links: [
      {
        href: "/fritak",
        label: "Søk fritak",
        description: "For forflytningshemmede og andre",
      },
      { href: "/rabatter", label: "Rabatter", description: "Med avtale, el og hydrogen" },
      { href: "/priser", label: "Priser" },
    ],
  },
  {
    id: "klage",
    label: "Klage",
    links: [
      {
        href: "/klage",
        label: "Klag på passering eller faktura",
        description: "Vi viser deg hvem som behandler klagen",
      },
      { href: "/klage/rettigheter", label: "Dine rettigheter" },
    ],
  },
  {
    id: "utenlandsk",
    label: "Utenlandsk bilist",
    links: [
      { href: "/en/driving-in-norway", label: "Driving in Norway" },
      { href: "/pl/jazda-po-norwegii", label: "Jazda po Norwegii" },
      { href: "/de/fahren-in-norwegen", label: "Fahren in Norwegen" },
      { href: "/epass24", label: "Uten brikke: Epass24" },
    ],
  },
];

const meta = {
  title: "Mønstre/Ramme/SiteNavigation",
  component: SiteNavigation,
  args: {
    groups,
    search: { href: "/sok", label: "Søk" },
    actions: (
      <Button asChild data-size="sm">
        <a href="/hvem-skal-jeg-kontakte">Hvem skal jeg kontakte?</a>
      </Button>
    ),
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Hovedmenyen (S7) er gruppert etter oppgaver, ikke etter hvem som eier innholdet. På desktop åpner hver gruppe et panel med lenker og korte hint; under 1280 px ligger gruppene i en skuff bak «Meny»-pillen. «Søk» og «Hvem skal jeg kontakte?» står alltid synlig, fordi det er de vanligste grunnene til å komme hit, og fordi de virker uten JavaScript. Legg klassen `pass-header-bar` på raden som holder logoen og menyen: da står logo og meny på én rad, og på mobil får handlingene sin egen rad under, i stedet for å brytes ord for ord ved siden av logoen. Avvik DSA-001: Designsystemet har ingen nettstedsnavigasjon, så oppførselen kommer fra ui-sdk og stilen bare fra --ds-*-tokens.",
      },
    },
  },
} satisfies Meta<typeof SiteNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: "desktop", isRotated: false } },
};

export const AktivSide: Story = {
  args: { currentHref: "/fritak" },
  globals: { viewport: { value: "desktop", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story: "Siden du står på er merket med aria-current i panelet og i mobilskuffen.",
      },
    },
  },
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil", isRotated: false } },
};
