import type { Meta, StoryObj } from "@storybook/react-vite";
import { bpsCompanies } from "./bps-companies";
import { SiteFooter } from "./site-footer";

const meta = {
  title: "Mønstre/Ramme/SiteFooter",
  component: SiteFooter,
  args: {
    companies: bpsCompanies(),
    groups: [
      {
        id: "oppgaver",
        heading: "Vanlige oppgaver",
        links: [
          { href: "/faktura", label: "Jeg har fått en faktura" },
          { href: "/finn-bompengeselskap", label: "Finn ditt bompengeselskap" },
          { href: "/brikke-og-avtale", label: "Skaff brikke og avtale" },
          { href: "/fritak", label: "Søk fritak" },
        ],
      },
      {
        id: "om",
        heading: "Om ordningen",
        links: [
          { href: "/slik-fungerer-bompenger", label: "Slik fungerer bompenger" },
          { href: "/utstedere", label: "Godkjente utstedere" },
          { href: "/bompengeselskapene", label: "Bompengeselskapene" },
        ],
      },
      {
        id: "nettstedet",
        heading: "Om nettstedet",
        links: [
          { href: "/personvern", label: "Personvern" },
          { href: "/tilgjengelighet", label: "Tilgjengelighetserklæring" },
          { href: "/driftsmeldinger", label: "Driftsmeldinger" },
          { href: "/svindel", label: "Svindel" },
        ],
      },
    ],
    language: { current: "nb", hrefs: { en: "/en", es: "/es", de: "/de", pl: "/pl" } },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Bunnteksten samler det som gir tillit: de fem bompengeselskapene med lik vekt, en kort setning om hvem som står bak, lenker til personvern og tilgjengelighetserklæring, og en tydelig linje om at vi ikke bruker informasjonskapsler. Språkvelgeren står også her, så den er lett å finne på alle sider.",
      },
    },
  },
} satisfies Meta<typeof SiteFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil", isRotated: false } },
};

export const Minimal: Story = {
  render: () => <SiteFooter />,
};
