import type { Meta, StoryObj } from "@storybook/react-vite";
import { PostcodeField } from "../patterns/postcode-field";
import { Hero } from "./hero";
import { SearchAskField } from "./search-ask-field";

const contact = {
  href: "/kontakt",
  label: "Hvem skal jeg kontakte?",
  description: "Svar på et par spørsmål, så vet du det",
};

const meta = {
  title: "Mønstre/Forside/Hero",
  component: Hero,
  args: { children: <SearchAskField variant="pill" /> },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Toppen av forsiden (S1). Overskriften er spørsmålet hele konseptet bygger på: «Hva skal du gjøre?». Typografien følger ordbildet i logoen: fet overskrift i brukerens ord («auto») og en tynn, sperret etikett i versaler («PASS»). Samme HTML gir to uttrykk med CSS alene. På brede skjermer (canvas HjemDesktop2) er helten hvit, med søkefeltet som pille og signalvifta til høyre: en kvartsirkel, logoens ytterste bue, med prikken i hjørnet og to tynne buer som sender videre. Uten eget bilde tegnes et dekorativt landskap i offset-strek med Rett vei-linjen. På smale skjermer (canvas Hjem) blir helten et navy bånd med lys tekst, søket og en stor «Hvem skal jeg kontakte?»-knapp, og bildet faller bort, så oppgaven alltid er øverst. Knappen vises bare der, fordi toppen av siden har den på brede skjermer. Det er alltid én h1.",
      },
    },
  },
} satisfies Meta<typeof Hero>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MedSok: Story = {
  name: "Med søk",
  args: { contact },
  globals: { viewport: { value: "desktop", isRotated: false } },
};

export const Mobil: Story = {
  args: { contact },
  globals: { viewport: { value: "mobil", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Navy bånd med lys tekst og logoens buer i hjørnet. Søkeknappen viser bare forstørrelsesglasset når feltet er smalt, men heter fortsatt «Søk» for skjermleser.",
      },
    },
  },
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

export const MedBilde: Story = {
  args: {
    media: <img src="/brand/autopass-logo.svg" alt="" />,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Et eget bilde maskeres som signalvifta på brede skjermer. Her vises logoen som plassholder for et foto. Gi bildet alt-tekst når det bærer mening, ellers tom alt.",
      },
    },
  },
};

export const UtenSnarvei: Story = {
  args: {
    children: undefined,
    intro: "Svar på et par spørsmål, så finner vi riktig selskap.",
  },
};
