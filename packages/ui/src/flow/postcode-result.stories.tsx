import type { Meta, StoryObj } from "@storybook/react-vite";
import { PostcodeResult } from "./postcode-result";

const meta = {
  title: "Mønstre/Flyt/PostcodeResult",
  component: PostcodeResult,
  parameters: {
    docs: {
      description: {
        component:
          "Svaret på «Hvor er du folkeregistrert?». Ved treff viser vi stedet og kommunen, så brukeren kan se at vi har forstått riktig før Aktørkortet kommer. Statusordet («Treff», «Postboks», «Svalbard» …) bærer meningen; farge og ikon gjentar den bare (WCAG 1.4.1). Kan ikke postnummeret brukes, er det aldri en blindvei (P6): «Endre» og «Velg kommune i en liste i stedet». Sett `live` når resultatet oppdateres uten sidelast, så skjermlesere får det opplest.",
      },
    },
  },
  args: {
    status: "found",
    postcode: "5003",
    place: "Bergen",
    municipality: "Bergen kommune",
    changeHref: "/fritak/finn-bompengeselskap",
    alternativeHref: "/fritak/kommuner",
  },
  argTypes: {
    status: {
      control: "inline-radio",
      options: ["found", "unknown", "po-box", "svalbard", "invalid"],
    },
  },
} satisfies Meta<typeof PostcodeResult>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Treff: Story = {};

export const TreffOslo: Story = {
  name: "Treff (Oslo)",
  args: { postcode: "0150", place: "Oslo", municipality: "Oslo kommune" },
};

export const UkjentPostnummer: Story = {
  name: "Ukjent postnummer",
  args: { status: "unknown", postcode: "1234" },
};

export const Postboks: Story = {
  args: { status: "po-box", postcode: "0101" },
};

export const Svalbard: Story = {
  args: { status: "svalbard", postcode: "9170" },
};

export const Ugyldig: Story = {
  args: { status: "invalid", postcode: "50O3" },
};

export const AlleTilstander: Story = {
  name: "Alle tilstander",
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--ds-size-4)", maxInlineSize: "40rem" }}>
      <PostcodeResult {...args} />
      <PostcodeResult {...args} status="unknown" postcode="1234" />
      <PostcodeResult {...args} status="po-box" postcode="0101" />
      <PostcodeResult {...args} status="svalbard" postcode="9170" />
      <PostcodeResult {...args} status="invalid" postcode="50O3" />
    </div>
  ),
};
