import type { Meta, StoryObj } from "@storybook/react-vite";
import { bpsCompanies } from "./bps-companies";
import { EndorsementBar } from "./endorsement-bar";

const companies = bpsCompanies();
const byId = (id: string) => {
  const company = companies.find((c) => c.id === id);
  if (!company) throw new Error(`Unknown company ${id}`);
  return company;
};

const meta = {
  title: "Mønstre/Ramme/EndorsementBar",
  component: EndorsementBar,
  args: { company: byId("ferde"), autopassLogoSrc: "/brand/autopass-logo.svg" },
  parameters: {
    docs: {
      description: {
        component:
          "«AutoPASS i hjørnet» (Profil, K02). AutoPASS sine egne logoregler sier at bompengeselskapene bruker både sin egen logo og AutoPASS-logoen, med AutoPASS øverst i høyre hjørne. Det gjør vi til et designprinsipp: selskapets logo til venstre, AutoPASS-merket i hjørnet og teksten «Bompengeselskap i AutoPASS-samarbeidet». Selskapsfargen er bare en stripe; logo og navn bærer identiteten.",
      },
    },
  },
} satisfies Meta<typeof EndorsementBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ferde: Story = {};
export const Fjellinjen: Story = { args: { company: byId("fjellinjen") } };
export const Vegfinans: Story = { args: { company: byId("vegfinans") } };
export const Vegamot: Story = { args: { company: byId("vegamot") } };
export const BompengeselskapNord: Story = { args: { company: byId("bpsnord") } };
