import { Button, Link, Paragraph } from "@digdir/designsystemet-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PRIKKEN_ICON_NAMES, PrikkenIcon, type PrikkenIconName } from "./prikken-icon";

// What each icon stands for on autopass.no (Egenart, move 2).
const LABELS: Record<PrikkenIconName, string> = {
  receipt: "Faktura",
  tag: "Brikke",
  wheelchair: "Fritak",
  toll: "Bomstasjon",
  "map-pin": "Postnummer",
  globe: "Utenlandsk kjøretøy",
  scale: "Klage",
  chat: "Kontakt",
  car: "Eierskifte",
  truck: "Tunge kjøretøy",
  coins: "Rabatt og priser",
};

const SIZES = [16, 24, 32, 48, 64] as const;

const ink = { color: "var(--ds-color-accent-text-default)" } as const;

const tile = {
  margin: 0,
  display: "grid",
  justifyItems: "center",
  gap: "var(--ds-size-2)",
  padding: "var(--ds-size-5) var(--ds-size-2)",
  borderRadius: "var(--ds-border-radius-lg)",
  background: "var(--ds-color-accent-background-tinted)",
  ...ink,
} as const;

const meta = {
  title: "Grunnmur/Ikoner",
  component: PrikkenIcon,
  args: { name: "receipt", title: "Faktura", size: 48, variant: "duotone" },
  argTypes: {
    name: { control: "select", options: PRIKKEN_ICON_NAMES },
    size: { control: "text" },
    variant: { control: "inline-radio", options: ["duotone", "line"] },
  },
  decorators: [
    (Story) => (
      <div style={ink}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component: [
          "«Prikken» er grep 2 i egenarten: et eget ikonsett der hvert ikon har signalprikken fra logoen øverst til høyre. 1,6 px avrundet strek på et 24-rutenett, i tekstfargen (`currentColor`), med en flate i is-tone under.",
          "**Duotone er standard.** Flaten er forskjøvet litt ned og til høyre, som fargeflaten i illustrasjonene (grep 3, «Offset-strek»). Den er pynt: streken alene bærer formen, så kontrasten avhenger ikke av tonen (WCAG 1.4.11). Tonen settes med `--pass-prikken-tone`; på tonede flater, som oppgaveflisen, går den ett hakk sterkere.",
          '**Bare strek** (`variant="line"`) brukes i løpende tekst og ved 16 px, der flaten bare gjør formen grøtete.',
          "Prikken lyser i signalfarge når lenken eller knappen rundt ikonet pekes på, får fokus eller er aktiv (`data-active`). Det er den samme bevegelsen som buene i illustrasjonene.",
          "**Bruk:** ikonet står nesten alltid ved siden av tekst. Da er det dekorativt og skal ikke ha `title`. Gi `title` bare når ikonet står alene og må ha et navn. En knapp med bare ikon får navnet på knappen (`aria-label`), ikke på ikonet.",
          "Ikonene erstatter ikke Aksel-ikonene i Designsystemet; de brukes der autopass.no trenger et eget uttrykk, som i oppgaveflisene på forsiden.",
        ].join("\n\n"),
      },
    },
  },
} satisfies Meta<typeof PrikkenIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Bruk kontrollene for å prøve navn, størrelse og tekstalternativ. */
export const Enkel: Story = {};

/** Hele settet, med navnet i koden og hva ikonet betyr. */
export const Galleri: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 9rem), 1fr))",
        gap: "var(--ds-size-4)",
      }}
    >
      {PRIKKEN_ICON_NAMES.map((name) => (
        <figure key={name} style={tile}>
          <PrikkenIcon name={name} size={48} />
          <figcaption style={{ display: "grid", justifyItems: "center" }}>
            <strong>{LABELS[name]}</strong>
            <code style={{ fontSize: "var(--ds-body-xs-font-size)" }}>{name}</code>
          </figcaption>
        </figure>
      ))}
    </div>
  ),
};

/** Bare strek og duotone side om side, og duotone på den tonede oppgaveflisen. */
export const StrekOgDuotone: Story = {
  name: "Strek og duotone",
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 9rem), 1fr))",
        gap: "var(--ds-size-4)",
      }}
    >
      {PRIKKEN_ICON_NAMES.map((name) => (
        <figure key={name} style={{ ...tile, background: "none" }}>
          <div style={{ display: "flex", gap: "var(--ds-size-3)" }}>
            <PrikkenIcon name={name} size={40} variant="line" />
            <PrikkenIcon name={name} size={40} />
          </div>
          <span className="pass-task-tile__icon">
            <PrikkenIcon name={name} />
          </span>
          <figcaption>
            <strong>{LABELS[name]}</strong>
          </figcaption>
        </figure>
      ))}
    </div>
  ),
};

/**
 * Fra 16 til 64 px. Standard er `1em`, så ikonet følger tekststørrelsen. 16 px og løpende tekst
 * bruker bare strek.
 */
export const Storrelser: Story = {
  name: "Størrelser",
  args: { name: "tag" },
  render: ({ name }) => (
    <div style={{ display: "grid", gap: "var(--ds-size-6)" }}>
      <div style={{ display: "flex", alignItems: "end", gap: "var(--ds-size-6)" }}>
        {SIZES.map((size) => (
          <figure key={size} style={{ margin: 0, display: "grid", justifyItems: "center" }}>
            <PrikkenIcon name={name} size={size} variant={size <= 16 ? "line" : "duotone"} />
            <figcaption>
              <code>{size}</code>
            </figcaption>
          </figure>
        ))}
      </div>
      <Paragraph>
        <PrikkenIcon name={name} variant="line" /> I løpende tekst er ikonet like stort som teksten.
      </Paragraph>
    </div>
  ),
};

/**
 * Prikken lyser når lenken pekes på eller får fokus. Tab gjennom lenkene for å se det med
 * tastatur. Den siste har `data-active` og lyser hele tiden (gjeldende side).
 */
export const PrikkenLyser: Story = {
  render: () => (
    <ul
      style={{
        display: "grid",
        gap: "var(--ds-size-3)",
        margin: 0,
        padding: 0,
        listStyle: "none",
      }}
    >
      <li>
        <Link href="#faktura">
          <PrikkenIcon name="receipt" size={24} /> Jeg har fått en faktura
        </Link>
      </li>
      <li>
        <Link href="#fritak">
          <PrikkenIcon name="wheelchair" size={24} /> Søk fritak
        </Link>
      </li>
      <li>
        <Link href="#postnummer" data-active="">
          <PrikkenIcon name="map-pin" size={24} /> Finn selskapet ditt
        </Link>
      </li>
    </ul>
  ),
};

/**
 * Dekorativt ved tekst (vanligst), med navn når ikonet står alene, og i en knapp med bare ikon,
 * der knappen har navnet.
 */
export const DekorativEllerMedNavn: Story = {
  name: "Dekorativt eller med navn",
  render: () => (
    <div style={{ display: "grid", gap: "var(--ds-size-5)", justifyItems: "start" }}>
      <Paragraph>
        <PrikkenIcon name="truck" size={24} variant="line" /> Tunge kjøretøy betaler takst for tunge
        kjøretøy.
      </Paragraph>
      <Paragraph style={{ display: "flex", alignItems: "center", gap: "var(--ds-size-2)" }}>
        <PrikkenIcon name="globe" size={32} title="Utenlandsk kjøretøy" />
        <span>DE · M-AB 1234</span>
      </Paragraph>
      <Button variant="secondary" icon aria-label="Kontakt oss">
        <PrikkenIcon name="chat" size={24} />
      </Button>
    </div>
  ),
};
