import { Button, Heading, Link, Paragraph } from "@digdir/designsystemet-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useId } from "react";
import { RoadLine } from "./road-line";
import { Surface, type SurfaceProps, type SurfaceTone } from "./surface";

const toneText: Record<SurfaceTone, { eyebrow: string; title: string; body: string }> = {
  plain: {
    eyebrow: "Bompenger i Norge",
    title: "Hva skal du gjøre?",
    body: "Svar på et par spørsmål, så sender vi deg til selskapet som faktisk kan hjelpe.",
  },
  navy: {
    eyebrow: "Spar med avtale",
    title: "20 % rabatt med brikke",
    body: "Personbiler med brikke og avtale får 20 % rabatt i alle automatiske bomstasjoner merket AutoPASS.",
  },
  "signal-is": {
    eyebrow: "Hjelp",
    title: "Dette skjer når du passerer en bomstasjon",
    body: "Brikken sender et signal, og passeringen registreres. Uten brikke tas det bilde av skiltet.",
  },
  sand: {
    eyebrow: "Forklaring",
    title: "Avtalen din bestemmer hvem du kontakter",
    body: "Har du brikke og avtale, er det utstederen din. Uten avtale kommer fakturaen fra bompengeselskapet.",
  },
  kveldssol: {
    eyebrow: "Bare pynt",
    title: "Husk å si opp avtalen når du selger bilen",
    body: "Ellers betaler du for passeringene til den nye eieren.",
  },
};

function Content({ tone, headingId }: { tone: SurfaceTone; headingId: string }) {
  const t = toneText[tone];
  return (
    <div style={{ display: "grid", gap: "var(--ds-size-3)", justifyItems: "start" }}>
      {/* Ordbildet: thin, spaced capitals over the bold heading. */}
      <p className="pass-flow-eyebrow">{t.eyebrow}</p>
      <Heading level={2} data-size="md" id={headingId}>
        {t.title}
      </Heading>
      <Paragraph>{t.body}</Paragraph>
      <Link href="/om-bompengeordningen">Les mer</Link>
      <Button asChild>
        <a href="/kontakt-et-utstederselskap">Skaff brikke og avtale</a>
      </Button>
    </div>
  );
}

function Example(props: Omit<SurfaceProps, "children" | "labelledBy">) {
  const id = useId();
  const tone = props.tone ?? "plain";
  return (
    <Surface {...props} labelledBy={id}>
      <Content tone={tone} headingId={id} />
    </Surface>
  );
}

const meta = {
  title: "Signal/Flater",
  component: Surface,
  args: { tone: "sand", padding: "md", shape: "bleed", contained: true, children: null },
  argTypes: {
    tone: { control: "inline-radio", options: ["plain", "navy", "signal-is", "sand", "kveldssol"] },
    padding: { control: "inline-radio", options: ["none", "sm", "md", "lg"] },
    shape: { control: "inline-radio", options: ["bleed", "rounded"] },
    children: { control: false },
    road: { control: false },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Fire flater gir siden rytme: navy (hero, svar), signal-is (hjelp), sand (forklaring) og kveldssol (bare pynt, som «husk» og «spar med avtale»). Navy bærer alltid teksten på lyse flater. På navy snus Designsystemet-fargene, så knapper, lenker og fokusring fortsatt synes. Sand og signal-is har ikke egne tokens; de er blandet fra sol, signal og nøytral med `color-mix()`. Alle toner holder minst 4,5:1 for tekst.",
      },
    },
  },
  render: (args) => <Example {...args} />,
} satisfies Meta<typeof Surface>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Sand: Story = {};
export const Navy: Story = { args: { tone: "navy" } };
export const SignalIs: Story = { name: "Signal-is", args: { tone: "signal-is" } };
export const Kveldssol: Story = { args: { tone: "kveldssol", shape: "rounded" } };
export const Plain: Story = { name: "Hvit", args: { tone: "plain" } };

export const AlleFlater: Story = {
  name: "Alle flater i rytme",
  render: () => (
    <div>
      <Example tone="plain" padding="lg" />
      <Example tone="navy" />
      <Example tone="signal-is" />
      <Example tone="sand" />
      <div style={{ padding: "var(--ds-size-6) var(--ds-size-4)" }}>
        <Example tone="kveldssol" shape="rounded" padding="sm" />
      </div>
    </div>
  ),
};

export const MedVeilinje: Story = {
  name: "Med Rett vei-linjen",
  args: { tone: "signal-is", road: <RoadLine /> },
  parameters: {
    docs: {
      description: {
        story: "Veilinjen får sin egen kolonne foran innholdet og ender i prikken nederst.",
      },
    },
  },
};
