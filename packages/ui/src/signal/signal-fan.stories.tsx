import { Heading, Paragraph } from "@digdir/designsystemet-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SignalFan } from "./signal-fan";

const meta = {
  title: "Signal/Signalvifta",
  component: SignalFan,
  args: { size: "md", tone: "signal", arcs: true, dot: true },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg", "fill"] },
    tone: { control: "inline-radio", options: ["accent", "signal", "sol"] },
  },
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Signalvifta er svaret vårt på Ferdes pille. Bilder maskeres som en kvartsirkel, den ytterste buen i logoen, festet øverst til høyre med prikken i hjørnet. Tynne buer utenfor masken «sender» videre. Bruk en stor vifte i hero og en liten på kort og nyheter, alltid i samme hjørne. Det er bare CSS (`border-radius: 0 0 0 100%`), ingen bildebehandling. Uten bilde tegnes en plassholder i profilens farger. Gi bildet en `alt` som beskriver innholdet, eller `alt=""` når det bare er stemning.',
      },
    },
  },
} satisfies Meta<typeof SignalFan>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plassholder: Story = {
  args: { artLabel: "Vei gjennom fjellandskap i kveldssol" },
};

export const Toner: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ds-size-15)" }}>
      <SignalFan {...args} tone="signal" />
      <SignalFan {...args} tone="accent" />
      <SignalFan {...args} tone="sol" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: "Tonen styrer bakgrunnen bak bildet og fargen på den ytterste ekkobuen.",
      },
    },
  },
};

export const Storrelser: Story = {
  name: "Størrelser",
  // Padded, not centered: the row must wrap at phone width instead of widening the page.
  parameters: { layout: "padded" },
  render: (args) => (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "start",
        gap: "var(--ds-size-15)",
        maxInlineSize: "100%",
      }}
    >
      <SignalFan {...args} size="sm" />
      <SignalFan {...args} size="md" />
      <SignalFan {...args} size="lg" />
    </div>
  ),
};

export const UtenBuer: Story = {
  name: "Uten ekkobuer",
  args: { arcs: false },
  parameters: {
    docs: {
      description: { story: "På kort og i lister der det er trangt: bare masken og prikken." },
    },
  },
};

export const MedEgetInnhold: Story = {
  name: "Med eget innhold",
  render: ({ size = "md", arcs = true, dot = true }) => (
    <SignalFan size={size} arcs={arcs} dot={dot} tone="sol">
      <svg
        role="img"
        aria-label="Frontrute med AutoPASS-brikke"
        viewBox="0 0 200 200"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ stroke: "var(--ds-color-accent-base-default)" }}
      >
        <path
          d="M34 160 L60 70 H160 L186 160 Z"
          style={{ fill: "var(--ds-color-neutral-background-default)", stroke: "none" }}
          transform="translate(6 6)"
        />
        <path d="M34 160 L60 70 H160 L186 160 Z" strokeWidth="3" />
        <rect
          x="98"
          y="78"
          width="24"
          height="38"
          rx="5"
          strokeWidth="3"
          style={{ fill: "var(--ds-color-signal-base-default)" }}
        />
        <path d="M70 180 h80" strokeWidth="3" />
      </svg>
    </SignalFan>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Send inn `<picture>`, et rammeverksbilde eller en illustrasjon som barn. Her en offset-strek-illustrasjon.",
      },
    },
  },
};

export const Hero: Story = {
  args: { size: "fill" },
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "var(--ds-size-10)",
        maxInlineSize: "77.5rem",
        marginInline: "auto",
        padding: "var(--ds-size-10) var(--ds-size-4)",
        overflow: "hidden",
      }}
    >
      <div style={{ flex: "1 1 22rem", display: "grid", gap: "var(--ds-size-4)" }}>
        <Heading level={1} data-size="2xl">
          Hva skal du gjøre?
        </Heading>
        <Paragraph data-size="lg">
          Svar på et par spørsmål, så sender vi deg til selskapet som faktisk kan hjelpe – første
          gang.
        </Paragraph>
      </div>
      <div style={{ flex: "1 1 20rem", maxInlineSize: "31.25rem" }}>
        <SignalFan {...args} />
      </div>
    </div>
  ),
};
