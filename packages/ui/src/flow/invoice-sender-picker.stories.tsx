import type { Meta, StoryObj } from "@storybook/react-vite";
import { InvoiceSenderPicker } from "./invoice-sender-picker";
import { bpsSenders, foreignSenders, issuerSenders } from "./story-data";

const meta = {
  title: "Mønstre/Flyt/InvoiceSenderPicker",
  component: InvoiceSenderPicker,
  parameters: {
    docs: {
      description: {
        component:
          "S4 «Jeg har fått en faktura». Brevhodet avslører ruten: står et bompengeselskap øverst, har du ikke avtale og fakturaen kommer derfra. Står en utsteder øverst, har du avtale og skal til utstederen. Bompengeselskapene vises med logo og navn (logoen alene er aldri nok), utstederne som navn, og «Jeg vet ikke» er alltid med (P6). Skjemaet er et vanlig GET-skjema, så svaret havner i URL-en og utfallssiden virker uten JavaScript (P4, P5).",
      },
    },
  },
  args: {
    senders: [...bpsSenders, ...issuerSenders, ...foreignSenders],
    action: "/faktura/svar",
    carry: { oppgave: "faktura" },
  },
} satisfies Meta<typeof InvoiceSenderPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const FjellinjenValgt: Story = {
  name: "Fjellinjen valgt",
  args: { defaultValue: "fjellinjen" },
};

export const UtstederValgt: Story = {
  name: "Utsteder valgt",
  args: { defaultValue: "flyt" },
};

export const MedFeil: Story = {
  name: "Med feil",
  args: { error: "Velg hvem som står øverst på fakturaen, eller «Jeg vet ikke»." },
};

export const BareBompengeselskap: Story = {
  name: "Bare bompengeselskap",
  parameters: {
    docs: {
      description: {
        story: "Grupper uten avsendere skjules. «Annet» med «Jeg vet ikke» vises alltid.",
      },
    },
  },
  args: { senders: bpsSenders },
};

export const UnderEnAnnenOverskrift: Story = {
  name: "Under en annen h1",
  args: { headingLevel: 2 },
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil" } },
};
