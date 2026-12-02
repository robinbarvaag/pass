import type { Meta, StoryObj } from "@storybook/react-vite";
import { BrandMark } from "./brand-mark";

const meta = {
  title: "Mønstre/Ramme/BrandMark",
  component: BrandMark,
  args: { href: "/" },
  parameters: {
    docs: {
      description: {
        component:
          "«AutoPASS i hjørnet» (Profil): AutoPASS-logoen, inline med uendret geometri og farger fra tokens, pluss «autopass.no» og «Drevet av de regionale bompengeselskapene» fra 1024 px. På mindre skjermer står logoen alene. Lenken heter «autopass.no – til forsiden». AutoPASS er et registrert varemerke; se docs/concept/brand/README.md for bruksreglene (stående, uendret, minst 24 px bred).",
      },
    },
  },
} satisfies Meta<typeof BrandMark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: "desktop", isRotated: false } },
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil", isRotated: false } },
};

export const Engelsk: Story = {
  args: {
    href: "/en",
    homeLabel: "home",
    tagline: "Run by the regional toll road companies",
    lang: "en",
  },
  globals: { viewport: { value: "desktop", isRotated: false } },
};
