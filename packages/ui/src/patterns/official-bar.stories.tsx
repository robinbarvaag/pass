import type { Meta, StoryObj } from "@storybook/react-vite";
import { OfficialBar } from "./official-bar";

const meta = {
  title: "Mønstre/Tillit/OfficialBar",
  component: OfficialBar,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Den offisielle linjen står øverst på hver side, over logoen. Den sier hvem som står bak nettstedet og lenker til svindelveiledningen, fordi falske bompengemeldinger er vanlige (K22). Linjen er navy og rolig: den skal skape tillit, ikke uro.",
      },
    },
  },
} satisfies Meta<typeof OfficialBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const Engelsk: Story = {
  args: {
    text: "Official information about road tolls from the regional toll road companies",
    link: { href: "/en/fraud", label: "How to spot fraud" },
  },
};

export const Polsk: Story = {
  args: {
    text: "Oficjalne informacje o opłatach drogowych od regionalnych spółek drogowych",
    link: { href: "/pl/oszustwa", label: "Jak rozpoznać oszustwo" },
  },
};
