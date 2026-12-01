import type { Meta, StoryObj } from "@storybook/react-vite";
import { AudienceDoors } from "./audience-doors";

const meta = {
  title: "Mønstre/Forside/AudienceDoors",
  component: AudienceDoors,
  parameters: {
    docs: {
      description: {
        component:
          "Målgruppedørene er oppdragsgivers egen modell: privatperson, bedrift, utenlandsk bilist og fritak. De står under oppgavefliser på forsiden for dem som heller vil lese om sin situasjon enn å starte en oppgave. Hver dør leder til en målgruppeside med visningene «Med avtale» og «Uten avtale».",
      },
    },
  },
} satisfies Meta<typeof AudienceDoors>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil", isRotated: false } },
};

export const Engelsk: Story = {
  args: {
    heading: "Does this apply to you?",
    doors: [
      { id: "private", href: "/en/private", label: "Private individual" },
      { id: "business", href: "/en/business", label: "Business" },
      { id: "foreign", href: "/en/driving-in-norway", label: "Foreign vehicle" },
      { id: "exemption", href: "/en/exemption", label: "Exemption" },
    ],
  },
};
