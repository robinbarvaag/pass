import type { Meta, StoryObj } from "@storybook/react-vite";
import { Illustration } from "../illustrations/illustration";
import { TollCalculatorTeaser } from "./toll-calculator-teaser";

// The calculator's door on the home page (PLAN §6.2, item 5), after «Gjelder det deg?».

const meta = {
  title: "Mønstre/Kalkulator/Teaser",
  component: TollCalculatorTeaser,
  parameters: { layout: "padded" },
  args: {
    eyebrow: "Bompengekalkulator",
    heading: "Hva koster turen?",
    children:
      "Velg hvor du kjører fra og til, og se prisen med og uten brikke, bomstasjon for bomstasjon.",
    action: { href: "#bompengekalkulator", label: "Regn ut turen" },
    examplesLabel: "Prøv for eksempel:",
    examples: [
      { href: "#flesland", label: "Bergen lufthavn Flesland – Bergen sentrum" },
      { href: "#gardermoen", label: "Oslo sentrum – Oslo lufthavn Gardermoen" },
    ],
    illustration: <Illustration name="bomstasjon" surface="sand" />,
  },
} satisfies Meta<typeof TollCalculatorTeaser>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Without example trips: the question and the pill. */
export const WithoutExamples: Story = { args: { examples: [] } };

export const English: Story = {
  args: {
    eyebrow: "Toll calculator",
    heading: "What does the trip cost?",
    children:
      "Choose where you drive from and to, and see the price with and without a tag, toll station by toll station.",
    action: { href: "#toll-calculator", label: "Calculate your trip" },
    examplesLabel: "Try for example:",
  },
};
