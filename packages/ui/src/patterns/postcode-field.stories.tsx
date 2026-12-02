import type { Meta, StoryObj } from "@storybook/react-vite";
import { PostcodeField } from "./postcode-field";

const meta = {
  title: "Mønstre/Flyt/PostcodeField",
  component: PostcodeField,
  parameters: {
    docs: {
      description: {
        component:
          "Kjernemekanikken (S2): skriv postnummeret der du er folkeregistrert, og få riktig bompengeselskap. Fire siffer med talltastatur (`inputmode=numeric`) og `autocomplete=postal-code`, så mobilen kan foreslå ditt eget. Skjemaet er et GET-skjema med label, beskrivelse og feil koblet med faste id-er i server-HTML, så det virker uten JavaScript (P5). Svaret vises med PostcodeResult, og postnummeret lagres ikke.",
      },
    },
  },
  args: {
    action: "/fritak/finn-bompengeselskap",
  },
} satisfies Meta<typeof PostcodeField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const Utfylt: Story = {
  args: { defaultValue: "5003", submitLabel: "Vis hvem som hjelper deg" },
};

export const Postboks: Story = {
  args: {
    defaultValue: "0101",
    error: "0101 er et postboksnummer. Skriv postnummeret til adressen der du bor.",
  },
};

export const Ugyldig: Story = {
  args: {
    defaultValue: "50O3",
    error: "Postnummeret må være fire siffer, for eksempel 5003.",
  },
};

export const KortLabel: Story = {
  name: "Kort label i en veiviser",
  parameters: {
    docs: {
      description: {
        story:
          "Inne i FlowShell står spørsmålet allerede i h1 («Hvor er du folkeregistrert?»), så feltet kan hete bare «Postnummer».",
      },
    },
  },
  args: { label: "Postnummer", carry: { oppgave: "fritak" } },
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil" } },
};

export const Stablet: Story = {
  name: "Stablet (postnummersteget)",
  parameters: {
    docs: {
      description: {
        story:
          "Postnr.dc.html: selve postnummersteget. Et stort felt med tynne, sperrede sifre og knappen under, med pil videre. På mobil fyller knappen bredden.",
      },
    },
  },
  args: {
    variant: "stacked",
    label: "Postnummer",
    submitLabel: "Vis hvem som hjelper deg",
  },
};
