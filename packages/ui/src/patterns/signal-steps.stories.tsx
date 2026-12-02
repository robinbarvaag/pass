import type { Meta, StoryObj } from "@storybook/react-vite";
import { SignalSteps } from "./signal-steps";

const meta = {
  title: "Signal/SignalSteps",
  component: SignalSteps,
  args: { current: 1, total: 3, title: "Hvor bor du?" },
  argTypes: {
    variant: { control: "inline-radio", options: ["arcs", "road"] },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Stegindikatoren er logoens prikk og tre buer. Én bue lyser per besvart steg; alle tre («Full signal») først når riktig selskap er funnet. Teksten bærer meningen, buene er dekor. Varianten «road» legger Rett vei-linjen inn i logoen: veien kommer inn fra teksten og går opp gjennom buene til prikken. Buene er portaler du kjører under, og de lyser fra utsiden og inn etter hvert som du passerer dem. Ringen på veien er deg. På svarsiden har veien nådd prikken.",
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

export const VeiSteg1: Story = {
  name: "Vei: steg 1",
  args: { variant: "road", title: "Kjøpt eller solgt bil" },
};

export const VeiSteg2: Story = {
  name: "Vei: steg 2",
  args: { variant: "road", current: 2, title: "Kjøpt eller solgt bil" },
};

export const VeiFremme: Story = {
  name: "Vei: fremme",
  args: { variant: "road", current: 3, done: true, title: "Ferde kan hjelpe deg" },
  decorators: [
    (Story) => (
      <div className="pass-outcome__signal" data-color="accent">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story:
          "På svarsiden ligger indikatoren på logoens navy kort. Veien har nådd prikken og alle tre buene lyser.",
      },
    },
  },
};

export const VeiMobil: Story = {
  name: "Vei på mobil",
  args: { variant: "road", current: 2, title: "Utenlandsk kjøretøy i Norge" },
  globals: { viewport: { value: "mobil", isRotated: false } },
};
