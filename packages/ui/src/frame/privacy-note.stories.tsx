import type { Meta, StoryObj } from "@storybook/react-vite";
import { PrivacyNote } from "./privacy-note";

const meta = {
  title: "Mønstre/Tillit/PrivacyNote",
  component: PrivacyNote,
  parameters: {
    docs: {
      description: {
        component:
          "En kort personvernlinje der brukeren skriver noe, ikke gjemt i en egen side. Vi lagrer ingen personopplysninger om bilister, og det sier vi der det betyr noe: under postnummerfeltet og søket.",
      },
    },
  },
} satisfies Meta<typeof PrivacyNote>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Postnummer: Story = {};

export const MedLenke: Story = {
  args: {
    children: "Vi bruker ikke informasjonskapsler og lagrer ikke hvem du er.",
    link: { href: "/personvern", label: "Les om personvern" },
  },
};
