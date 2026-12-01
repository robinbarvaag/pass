import type { Meta, StoryObj } from "@storybook/react-vite";
import { SignalSteps } from "./signal-steps";

const meta = {
  title: "Signal/SignalSteps",
  component: SignalSteps,
  args: { current: 1, total: 3, title: "Hvor bor du?" },
  parameters: {
    docs: {
      description: {
        component:
          "Stegindikatoren er logoens prikk og tre buer. Én bue lyser per besvart steg; alle tre («Full signal») først når riktig selskap er funnet. Teksten bærer meningen, buene er dekor.",
      },
    },
  },
} satisfies Meta<typeof SignalSteps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Steg1: Story = {};
export const Steg2: Story = { args: { current: 2, title: "Hvilken kommune?" } };
export const FullSignal: Story = {
  args: { current: 3, done: true, title: "Ferde kan hjelpe deg" },
};
