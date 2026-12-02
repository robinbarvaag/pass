import type { Meta, StoryObj } from "@storybook/react-vite";
import { PrivacyNote } from "../frame/privacy-note";
import { storyPlaces } from "./story-data";
import { TollCalculatorErrors, TollCalculatorForm } from "./toll-calculator-form";

const meta = {
  title: "Mønstre/Kalkulator/TollCalculatorForm",
  component: TollCalculatorForm,
  parameters: { layout: "padded" },
  args: {
    action: "/bompengekalkulator#resultat",
    places: storyPlaces,
    values: {
      from: "bergen-lufthavn",
      to: "bergen-sentrum",
      date: "2026-12-01",
      time: "07:30",
      vehicle: "personbil",
      fuel: "fossil",
      agreement: true,
    },
    footer: <PrivacyNote>Vi lagrer ikke hvor du skal.</PrivacyNote>,
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "26rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TollCalculatorForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Utfylt: Story = {};

export const Tom: Story = {
  args: {
    values: {
      from: "",
      to: "",
      date: "2026-12-01",
      time: "07:30",
      vehicle: "personbil",
      fuel: "fossil",
      agreement: false,
    },
  },
};

/** Same place twice: the field says what is wrong, and the summary sits where the answer goes. */
export const SammeSted: Story = {
  args: {
    idPrefix: "kalk",
    values: {
      from: "bergen-sentrum",
      to: "bergen-sentrum",
      date: "2026-12-01",
      time: "07:30",
      vehicle: "personbil",
      fuel: "fossil",
      agreement: false,
    },
    errors: { to: "Fra og til er samme sted. Velg et annet sted å kjøre til." },
  },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <TollCalculatorErrors idPrefix="kalk" errors={args.errors ?? {}} />
      <TollCalculatorForm {...args} />
    </div>
  ),
};
