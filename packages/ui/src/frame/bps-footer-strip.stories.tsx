import type { Meta, StoryObj } from "@storybook/react-vite";
import { bpsCompanies } from "./bps-companies";
import { BpsFooterStrip } from "./bps-footer-strip";

const meta = {
  title: "Mønstre/Ramme/BpsFooterStrip",
  component: BpsFooterStrip,
  args: { companies: bpsCompanies() },
  parameters: {
    docs: {
      description: {
        component:
          "De fem regionale bompengeselskapene med lik vekt (KONSEPT §4). Stripen står i bunnteksten under «Drevet av de regionale bompengeselskapene». Hver logo er en lenke med selskapsnavnet som alt-tekst. Rekkefølgen er fast og sier ikke noe om hvem som hjelper deg; det avgjør bare resolveActor.",
      },
    },
  },
} satisfies Meta<typeof BpsFooterStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil", isRotated: false } },
};

export const Engelsk: Story = { args: { heading: "Run by the regional toll road companies" } };
