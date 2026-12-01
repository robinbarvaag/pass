import type { Meta, StoryObj } from "@storybook/react-vite";
import { ContactBlock } from "./contact-block";

const meta = {
  title: "Mønstre/Tillit/ContactBlock",
  component: ContactBlock,
  args: {
    name: "Ferde",
    description: "Faktura uten avtale og fritak i Agder, Rogaland og Vestland",
    phone: "51 00 00 00",
    hours: "hverdager 08–15.30",
    email: "post@ferde.no",
    link: { href: "https://www.ferde.no/kontakt", label: "Kontaktskjema hos Ferde" },
    color: "ferde",
    logo: <img src="/brand/bps/ferde.png" alt="" />,
  },
  parameters: {
    docs: {
      description: {
        component:
          "Kontaktblokken viser hvem du kontakter og hvordan. Brukes i utfall og på «Hvem skal jeg kontakte?». Selskapsfargen er bare en stripe til venstre og vises når ansvaret går over til selskapet (P8); navn og logo bærer identiteten. Telefonnummer settes tynt og sperret, som «PASS» i logoen. Kontaktopplysningene her er eksempeldata.",
      },
    },
  },
} satisfies Meta<typeof ContactBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Bompengeselskap: Story = {};

// Neutral cards: no company colour, because responsibility has not passed to a BPS (P8).
export const Utsteder: Story = {
  render: () => (
    <ContactBlock
      name="Din utsteder"
      description="Har du brikke og avtale, er det utstederen som sender fakturaen og svarer på spørsmål om den."
      link={{ href: "/utstedere", label: "Se godkjente AutoPASS-utstedere" }}
    />
  ),
};

export const UtenlandskBilist: Story = {
  render: () => (
    <ContactBlock
      name="Epass24"
      description="Utenlandske kjøretøy uten brikke. Registrer bilen og betal på nett."
      link={{ href: "https://www.epass24.com", label: "Gå til Epass24" }}
    />
  ),
};
