import type { Meta, StoryObj } from "@storybook/react-vite";
import { PostcodeField } from "../patterns/postcode-field";
import { Hero } from "./hero";
import { SearchAskField } from "./search-ask-field";

const meta = {
  title: "Mønstre/Forside/Hero",
  component: Hero,
  args: { children: <SearchAskField /> },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Toppen av forsiden (S1). Overskriften er spørsmålet hele konseptet bygger på: «Hva skal du gjøre?». Typografien følger ordbildet i logoen: fet overskrift i brukerens ord («auto») og en tynn, sperret etikett i versaler («PASS»). Til høyre står signalvifta (egenart 1): en kvartsirkel, logoens ytterste bue, med prikken i hjørnet og to tynne buer som sender videre. Uten eget bilde tegnes et dekorativt landskap i offset-strek med Rett vei-linjen. På mobil kommer teksten først og vifta etter, så oppgaven alltid er øverst.",
      },
    },
  },
} satisfies Meta<typeof Hero>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MedSok: Story = {
  name: "Med søk",
  globals: { viewport: { value: "desktop", isRotated: false } },
};

export const MedPostnummer: Story = {
  args: {
    eyebrow: "Fritak for forflytningshemmede",
    heading: "Finn ditt bompengeselskap",
    intro:
      "Fritaket søkes hos bompengeselskapet der du bor. Skriv postnummeret ditt, så finner vi det.",
    children: <PostcodeField action="/fritak/finn-bompengeselskap" />,
  },
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil", isRotated: false } },
};

export const MedBilde: Story = {
  args: {
    media: <img src="/brand/autopass-logo.svg" alt="" />,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Et eget bilde maskeres som signalvifta. Her vises logoen som plassholder for et foto. Gi bildet alt-tekst når det bærer mening, ellers tom alt.",
      },
    },
  },
};

export const UtenSnarvei: Story = {
  args: { children: undefined, intro: "Svar på et par spørsmål, så finner vi riktig selskap." },
};
