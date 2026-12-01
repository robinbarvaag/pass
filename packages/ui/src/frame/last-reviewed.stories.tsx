import type { Meta, StoryObj } from "@storybook/react-vite";
import { LastReviewed } from "./last-reviewed";

const meta = {
  title: "Mønstre/Tillit/LastReviewed",
  component: LastReviewed,
  args: { date: "2026-12-01", by: "Ferde" },
  parameters: {
    docs: {
      description: {
        component:
          "«Sist kontrollert» står under utfall og aktørkort. Den viser at innholdet er fersk og hvem som står for det (Sanity `lastReviewedAt/By`). Datoen skrives med ord og i <time> med maskinlesbar dato. Studio varsler når noe er eldre enn seks måneder.",
      },
    },
  },
} satisfies Meta<typeof LastReviewed>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const UtenAvsender: Story = {
  render: () => <LastReviewed date="2026-11-15" />,
};

export const Tysk: Story = {
  args: { locale: "de-DE", labels: { prefix: "Zuletzt geprüft am", by: "von" } },
};
