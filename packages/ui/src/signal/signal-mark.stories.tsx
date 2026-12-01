import type { Meta, StoryObj } from "@storybook/react-vite";
import { SignalMark } from "./signal-mark";
import { Surface } from "./surface";

const meta = {
  title: "Signal/Signalmerket",
  component: SignalMark,
  args: { lit: 3, tone: "accent", size: "lg" },
  argTypes: {
    lit: { control: { type: "inline-radio" }, options: [0, 1, 2, 3] },
    tone: { control: "inline-radio", options: ["accent", "signal", "sol", "contrast", "current"] },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Signalmerket er prikken og de tre buene fra AutoPASS-logoen, lÃ¸st ut som et eget tegn. Prikken er deg, buene er stegene, og tre lysende buer betyr Â«full signalÂ»: riktig selskap er funnet. Bruk det i steg, lasting og Â«TreffÂ», og som pynt i hjÃ¸rnet av kort. Merket er dekor (aria-hidden) med mindre du gir det `title`; teksten ved siden av skal alltid bÃ¦re meningen.",
      },
    },
  },
} satisfies Meta<typeof SignalMark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FullSignal: Story = {};

export const AntallBuer: Story = {
  name: "Antall buer (lit 0â€“3)",
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ds-size-8)", alignItems: "end" }}>
      {([0, 1, 2, 3] as const).map((lit) => (
        <figure key={lit} style={{ margin: 0, display: "grid", gap: "var(--ds-size-2)" }}>
          <SignalMark {...args} lit={lit} />
          <figcaption>{lit === 3 ? "Full signal" : `${lit} av 3`}</figcaption>
        </figure>
      ))}
    </div>
  ),
};

export const Toner: Story = {
  render: (args) => (
    <div
      style={{ display: "flex", flexWrap: "wrap", gap: "var(--ds-size-6)", alignItems: "center" }}
    >
      <SignalMark {...args} tone="accent" />
      <SignalMark {...args} tone="signal" />
      <SignalMark {...args} tone="sol" />
      <Surface tone="navy" padding="sm" shape="rounded" as="div">
        <SignalMark {...args} tone="contrast" />
      </Surface>
    </div>
  ),
};

export const Storrelser: Story = {
  name: "StÃ¸rrelser",
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ds-size-6)", alignItems: "end" }}>
      {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
        <SignalMark key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

export const Ekko: Story = {
  name: "Ekko uten prikk",
  args: { dot: false, fade: true, size: "xl" },
  parameters: {
    docs: {
      description: {
        story:
          "Uten prikk og med falmende ytterbuer. Brukes i hjÃ¸rnet av kort der prikken allerede sitter i et Prikken-ikon.",
      },
    },
  },
};

export const Laster: Story = {
  args: { pulse: true, lit: 0 },
  render: (args) => (
    <p style={{ display: "flex", gap: "var(--ds-size-3)", alignItems: "center", margin: 0 }}>
      <SignalMark {...args} size="md" />
      <span role="status">Leter etter riktig selskap â€¦</span>
    </p>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Under lasting pulserer buene utover Ã©n etter Ã©n. Med redusert bevegelse stÃ¥r merket stille, og statusteksten sier hva som skjer.",
      },
    },
  },
};

export const MedNavn: Story = {
  name: "Med tilgjengelig navn",
  args: { title: "Full signal: riktig selskap funnet" },
  parameters: {
    docs: {
      description: {
        story: "Bare nÃ¥r merket stÃ¥r alene og mÃ¥ forstÃ¥s uten tekst ved siden av.",
      },
    },
  },
};
