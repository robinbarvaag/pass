import type { Meta, StoryObj } from "@storybook/react-vite";
import { FactCard } from "./fact-card";

// Offset-strek (egenart 3): navy stroke, colour fill shifted a little down and right, like a
// print slightly out of register. Fills use tokens through CSS variables.
function TollGateIllustration() {
  const shift = "translate(5 5)";
  // var() does not work in SVG presentation attributes, so colours go through style.
  const ink = {
    style: { stroke: "var(--ds-color-accent-base-default)", fill: "none" },
    strokeWidth: 3,
  } as const;
  return (
    <svg
      role="img"
      aria-label="Bil kjører under en bomstasjon som sender signal"
      width="200"
      height="190"
      viewBox="0 0 200 190"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M20 182 L80 70 H120 L180 182 Z"
        style={{ fill: "var(--ds-color-neutral-background-default)" }}
        transform={shift}
      />
      <rect
        x="26"
        y="40"
        width="148"
        height="12"
        style={{ fill: "var(--ds-color-signal-base-default)" }}
        transform={shift}
      />
      <rect
        x="66"
        y="118"
        width="68"
        height="42"
        rx="10"
        style={{ fill: "var(--ds-color-sol-base-default)" }}
        transform={shift}
      />
      <path d="M20 182 L80 70 H120 L180 182" {...ink} />
      <path d="M100 90v14M100 120v14M100 150v14" {...ink} />
      <path d="M30 182 V40 H174 V182" {...ink} />
      <rect x="26" y="40" width="148" height="12" {...ink} />
      <rect x="88" y="52" width="24" height="10" {...ink} />
      <rect x="66" y="118" width="68" height="42" rx="10" {...ink} />
      <path d="M74 118 l8 -18 h36 l8 18" {...ink} />
      <circle cx="80" cy="162" r="7" style={{ fill: "var(--ds-color-accent-base-default)" }} />
      <circle cx="120" cy="162" r="7" style={{ fill: "var(--ds-color-accent-base-default)" }} />
      <circle cx="160" cy="18" r="4" style={{ fill: "var(--ds-color-accent-base-default)" }} />
      <path d="M146 18a14 14 0 0 0 14 14M136 18a24 24 0 0 0 24 24" {...ink} />
    </svg>
  );
}

const meta = {
  title: "Mønstre/Forside/FactCard",
  component: FactCard,
  args: {
    eyebrow: "Spar med avtale",
    fact: "20 % rabatt med brikke",
    children:
      "Personbiler med brikke og avtale får 20 % rabatt. Nullutslippskjøretøy får 30–100 %, avhengig av prosjekt.",
    action: { href: "/brikke-og-avtale", label: "Skaff brikke og avtale" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Faktakort bruker flatene fra egenart 6: navy, signal-is og sand. Det korte faktumet er overskriften, så det leses først. Navy-kortet («spar») har signalbuene svakt i hjørnet og brukes for gevinsten ved å ha avtale (B3). Lyse flater har alltid navy tekst. Sand har ikke eget token og blandes fra sol og nøytral med color-mix().",
      },
    },
  },
} satisfies Meta<typeof FactCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NavySpar: Story = {};

export const SignalIs: Story = {
  args: {
    tone: "ice",
    eyebrow: "",
    fact: "Dette skjer når du passerer en bomstasjon",
    children:
      "Brikka sender et signal, og passeringen registreres. Uten brikke tas bilde av skiltet.",
    action: { href: "/slik-fungerer-bompenger", label: "Slik fungerer bompenger" },
    illustration: <TollGateIllustration />,
  },
};

export const Sand: Story = {
  args: {
    tone: "sand",
    eyebrow: "Hvem gjør hva?",
    fact: "Avtalen din bestemmer hvem du kontakter",
    children:
      "Har du brikke og avtale, er det utstederen din. Uten avtale kommer fakturaen i posten fra bompengeselskapet som eier bomstasjonen.",
    action: { href: "/hvem-skal-jeg-kontakte", label: "Finn ut hvem du skal kontakte" },
  },
};

export const SideOmSide: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
      <div style={{ flex: "1 1 20rem" }}>
        <FactCard
          tone="ice"
          fact="Dette skjer når du passerer en bomstasjon"
          illustration={<TollGateIllustration />}
          action={{ href: "/slik-fungerer-bompenger", label: "Slik fungerer bompenger" }}
        >
          Brikka sender et signal, og passeringen registreres. Uten brikke tas bilde av skiltet.
        </FactCard>
      </div>
      <div style={{ flex: "1 1 20rem" }}>
        <FactCard
          eyebrow="Spar med avtale"
          fact="20 % rabatt med brikke"
          action={{ href: "/brikke-og-avtale", label: "Skaff brikke og avtale" }}
        >
          Personbiler med brikke og avtale får 20 % rabatt.
        </FactCard>
      </div>
    </div>
  ),
};
