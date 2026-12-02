import { Card, CardBlock, Heading, Paragraph } from "@digdir/designsystemet-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ILLUSTRATION_NAMES,
  ILLUSTRATION_TITLES,
  Illustration,
  type IllustrationName,
  type IllustrationSurface,
} from "./illustration";

// Where each motif belongs: one motif per task or audience (KONSEPT §6, PLAN K04).
const USAGE: Record<IllustrationName, string> = {
  bomstasjon: "Slik fungerer bompenger. Forside og «Om AutoPASS».",
  brikke: "Skaff brikke og avtale. Bilister uten avtale.",
  "ditt-kort": "Svaret: selskapet som kan hjelpe deg (S3).",
  postnummer: "Finn selskapet ditt med postnummer (S2).",
  faktura: "Jeg har fått en faktura (S4).",
  utland: "Utenlandske kjøretøy og besøkende.",
  fritak: "Fritak og rabatt for forflytningshemmede.",
  tunge: "Tunge kjøretøy og næringsliv.",
  klage: "Klage på passering eller faktura.",
  kontakt: "Kontakt og kundeservice.",
  tur: "Bompengekalkulatoren: hva koster turen fra A til B.",
  eierskifte: "Eierskifte: når bilen får ny eier.",
};

const SURFACES: { surface: IllustrationSurface | undefined; label: string }[] = [
  { surface: undefined, label: "Ingen flate (hvit side)" },
  { surface: "sand", label: "Sand – forklaring" },
  { surface: "ice", label: "Signal-is – hjelp" },
  { surface: "navy", label: "Navy – hero og svar" },
];

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 14rem), 1fr))",
  gap: "var(--ds-size-6)",
} as const;

const figure = {
  margin: 0,
  display: "grid",
  gap: "var(--ds-size-2)",
  alignContent: "start",
} as const;

const meta = {
  title: "Grunnmur/Illustrasjoner",
  component: Illustration,
  args: { name: "bomstasjon" },
  argTypes: {
    name: { control: "select", options: ILLUSTRATION_NAMES },
    surface: { control: "inline-radio", options: [undefined, "sand", "ice", "navy"] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "64rem" }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component: [
          "«Offset-strek» er grep 3 i egenarten. Fjellinjen har illustrasjonene sine; dette er vårt svar: frontale, enkle og varme motiver med navy strek, der fargeflaten er forskjøvet litt ned og til høyre, som et trykk som er litt ute av register.",
          "Fire farger: navy, signal-is, kveldssol og sand. Signalet fra logoen (prikken og tre buer) er alltid med et sted i bildet, og buene lyser når kortet rundt peker eller får fokus.",
          "**Bruk:** ett motiv per oppgave eller målgruppe, aldri to motiver om hverandre for samme ting. Illustrasjonen er pynt: overskriften og teksten ved siden av bærer alltid meningen. Da er den dekorativ (`aria-hidden`) og trenger ingen `title`. Gi `title` bare når bildet står alene og sier noe teksten ikke sier.",
          "**Farger:** alle farger kommer fra `--ds-*`-tokens, så settet følger temaet og mørk modus. Sand finnes ikke som token og blandes med `color-mix()` av sol- og nøytral-toner.",
        ].join("\n\n"),
      },
    },
  },
} satisfies Meta<typeof Illustration>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Bruk kontrollene for å bla gjennom motiver og flater. */
export const Enkel: Story = {
  args: { name: "bomstasjon", title: ILLUSTRATION_TITLES.bomstasjon, surface: "sand" },
  render: (args) => (
    <div style={{ maxInlineSize: "20rem" }}>
      <Illustration {...args} />
    </div>
  ),
};

/** Hele settet med navn i koden og hvor motivet brukes. */
export const Galleri: Story = {
  render: () => (
    <div style={grid}>
      {ILLUSTRATION_NAMES.map((name) => (
        <figure key={name} style={figure}>
          <Illustration name={name} surface="sand" />
          <figcaption style={{ display: "grid", gap: "var(--ds-size-1)" }}>
            <Paragraph data-size="sm">
              <strong>
                <code>{name}</code>
              </strong>
            </Paragraph>
            <Paragraph data-size="sm">{USAGE[name]}</Paragraph>
          </figcaption>
        </figure>
      ))}
    </div>
  ),
};

/** Samme motiv på de fire flatene. På navy blir streken hvit. */
export const Flater: Story = {
  args: { name: "ditt-kort" },
  render: ({ name }) => (
    <div style={grid}>
      {SURFACES.map(({ surface, label }) => (
        <figure key={label} style={figure}>
          <Illustration name={name} {...(surface ? { surface } : {})} />
          <figcaption>
            <Paragraph data-size="sm">{label}</Paragraph>
          </figcaption>
        </figure>
      ))}
    </div>
  ),
};

function TaskCard({ name, title, text }: { name: IllustrationName; title: string; text: string }) {
  return (
    <Card asChild data-color="accent">
      <a href={`#${name}`} style={{ textDecoration: "none" }}>
        <CardBlock>
          <Illustration name={name} />
        </CardBlock>
        <CardBlock>
          <Heading level={3} data-size="xs">
            {title}
          </Heading>
          <Paragraph data-size="sm">{text}</Paragraph>
        </CardBlock>
      </a>
    </Card>
  );
}

/**
 * Riktig bruk: illustrasjonen står ved en overskrift som sier det samme, så den er dekorativ.
 * Pek på eller tab til et kort: signalet «sender», buene ruller ut i signalfarge.
 */
export const IKort: Story = {
  render: () => (
    <div style={grid}>
      <TaskCard name="faktura" title="Jeg har fått en faktura" text="Forstå hva du betaler for." />
      <TaskCard name="fritak" title="Søk fritak" text="For deg med parkeringstillatelse." />
      <TaskCard
        name="utland"
        title="Utenlandsk kjøretøy"
        text="Slik betaler du bompenger i Norge."
      />
    </div>
  ),
};

/** Aktiv tilstand uten peker (`data-active`): signalet lyser, til skjermbilder og test. */
export const SignalLyser: Story = {
  args: { name: "bomstasjon" },
  render: ({ name }) => (
    <div style={grid}>
      <div style={figure}>
        <Illustration name={name} surface="sand" />
        <Paragraph data-size="sm">Hvile</Paragraph>
      </div>
      <div data-active="" style={figure}>
        <Illustration name={name} surface="sand" />
        <Paragraph data-size="sm">Aktiv: buene lyser</Paragraph>
      </div>
      <div data-active="" style={figure}>
        <Illustration name={name} surface="navy" />
        <Paragraph data-size="sm">Aktiv på navy</Paragraph>
      </div>
    </div>
  ),
};

/**
 * Når bildet står alene og sier noe teksten ikke sier, får det `title`. Det blir da et bilde
 * med navn (`role="img"`) for skjermlesere.
 */
export const MedTekstalternativ: Story = {
  args: { name: "brikke", title: ILLUSTRATION_TITLES.brikke, surface: "ice" },
  render: (args) => (
    <div style={{ maxInlineSize: "20rem" }}>
      <Illustration {...args} />
    </div>
  ),
};
