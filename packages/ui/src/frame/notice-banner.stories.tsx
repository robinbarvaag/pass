import type { Meta, StoryObj } from "@storybook/react-vite";
import { NoticeBanner } from "./notice-banner";

const meta = {
  title: "Mønstre/Ramme/NoticeBanner",
  component: NoticeBanner,
  args: {
    tone: "warning",
    heading: "Falske SMS-er om bompenger",
    children:
      "Det går falske meldinger om ubetalt bompengefaktura med lenke til betaling. Ikke trykk på lenken.",
    link: { href: "/svindel", label: "Slik kjenner du igjen svindel" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Varsel øverst på siden, styrt fra Sanity (`notice`) med tone, periode og plassering. Bygger på Alert fra Designsystemet. Tonen sies også med ord for skjermlesere («Advarsel:»), så den aldri bæres av farge og ikon alene. Brukes sparsomt: ett varsel om gangen, og bare når det angår mange.",
      },
    },
  },
} satisfies Meta<typeof NoticeBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Svindelvarsel: Story = {};

export const Informasjon: Story = {
  args: {
    tone: "info",
    heading: "Nye priser i Bergen fra 1. januar",
    children: "Ferde justerer prisene i bomringen i Bergen fra 1. januar 2027.",
    link: { href: "/priser", label: "Se de nye prisene" },
  },
};

export const Driftsmelding: Story = {
  render: () => (
    <NoticeBanner tone="danger">
      Betaling på nett er ute av drift hos Vegamot. Fristen på fakturaen din blir forlenget.
    </NoticeBanner>
  ),
  parameters: {
    docs: { description: { story: "Uten overskrift sies tonen først i teksten («Viktig:»)." } },
  },
};
