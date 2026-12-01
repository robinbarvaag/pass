import type { Meta, StoryObj } from "@storybook/react-vite";
import { RoadLine } from "./road-line";
import { Surface } from "./surface";

const meta = {
  title: "Signal/Rett vei-linjen",
  component: RoadLine,
  args: { orientation: "vertical", shape: "straight", band: true, end: true, tone: "accent" },
  argTypes: {
    orientation: { control: "inline-radio", options: ["vertical", "horizontal", "auto"] },
    shape: { control: "inline-radio", options: ["straight", "winding"] },
    tone: { control: "inline-radio", options: ["accent", "contrast"] },
  },
  decorators: [
    (Story) => (
      <div style={{ blockSize: "18rem" }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          "Konseptet heter «Rett vei», så la det være en vei. En stiplet veilinje går gjennom forsiden og flytene og binder seksjonene sammen. Hvert stopp er et steg, og veien ender alltid i prikken: Ditt kort. Linjen er alltid dekor (aria-hidden). På mobil er den rett og vertikal langs stegene; på desktop kan den gå på tvers eller svinge.",
      },
    },
  },
} satisfies Meta<typeof RoadLine>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Vertikal: Story = {};

export const Horisontal: Story = {
  args: { orientation: "horizontal" },
};

export const Auto: Story = {
  args: { orientation: "auto" },
  parameters: {
    docs: {
      description: { story: "Vertikal på smale skjermer, horisontal fra 48rem." },
    },
  },
};

export const Svingete: Story = {
  args: { shape: "winding", orientation: "horizontal" },
  parameters: {
    docs: {
      description: {
        story: "Den svingete veien fra forsiden. Streken beholder bredden når boksen strekkes.",
      },
    },
  },
};

export const UtenBand: Story = {
  name: "Uten veibånd",
  args: { band: false },
};

export const PaNavy: Story = {
  name: "På navy",
  args: { tone: "contrast", orientation: "horizontal" },
  render: (args) => (
    <Surface tone="navy" shape="rounded" as="div">
      <RoadLine {...args} />
    </Surface>
  ),
};
