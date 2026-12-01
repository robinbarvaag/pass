import { Card, Heading, Paragraph } from "@digdir/designsystemet-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PrikkenIcon, type PrikkenIconName } from "../patterns/prikken-icon";
import { SignalMark } from "./signal-mark";

type TileProps = {
  title: string;
  hint: string;
  icon: PrikkenIconName;
  href?: string;
  active?: boolean;
};

function Tile({ title, hint, icon, href = "/oppgaver", active = false }: TileProps) {
  return (
    <Card asChild data-variant="tinted" className="pass-signal-host">
      <a href={href} data-active={active ? "" : undefined} style={{ display: "grid", gap: 8 }}>
        <SignalMark animate corner dot={false} fade size="xl" />
        <span
          style={{ fontSize: "var(--ds-size-8)", color: "var(--ds-color-accent-text-default)" }}
        >
          <PrikkenIcon name={icon} />
        </span>
        <Heading level={3} data-size="xs">
          {title}
        </Heading>
        <Paragraph data-size="sm">{hint}</Paragraph>
      </a>
    </Card>
  );
}

const meta = {
  title: "Signal/Signal i bevegelse",
  component: SignalMark,
  parameters: {
    docs: {
      description: {
        component:
          "Kort som «sender» når du peker på dem eller gir dem fokus: buene ruller ut fra hjørnet, og prikken i ikonet lyser cyan. Sett klassen `pass-signal-host` på kortet og bruk `SignalMark` med `animate` og `corner` inni, eller klassen `pass-signal-roll` på et eget element. `data-active` på verten viser tilstanden uten interaksjon. Ved redusert bevegelse vises bare tilstanden, uten animasjon. Fokusringen kommer fra Designsystemet og er alltid tydelig.",
      },
    },
  },
} satisfies Meta<typeof SignalMark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Oppgavekort: Story = {
  render: () => (
    <ul
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 18rem), 1fr))",
        gap: "var(--ds-size-4)",
        margin: 0,
        padding: 0,
        listStyle: "none",
      }}
    >
      <li style={{ display: "grid" }}>
        <Tile
          icon="receipt"
          title="Jeg har fått en faktura"
          hint="Hvem sendte den, og hvordan betaler du?"
        />
      </li>
      <li style={{ display: "grid" }}>
        <Tile icon="map-pin" title="Finn ditt bompengeselskap" hint="Skriv postnummeret ditt" />
      </li>
      <li style={{ display: "grid" }}>
        <Tile icon="tag" title="Skaff brikke og avtale" hint="Spar opptil 20 % på passeringene" />
      </li>
    </ul>
  ),
};

export const Tilstander: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 14rem), 1fr))",
        gap: "var(--ds-size-4)",
      }}
    >
      <Tile icon="wheelchair" title="Søk fritak" hint="Hvile" />
      <Tile icon="wheelchair" title="Søk fritak" hint="Aktiv: buene har rullet ut" active />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Hvile og aktiv tilstand side om side. Pek på eller tab til kortet for å se overgangen.",
      },
    },
  },
};

export const RullUt: Story = {
  name: "pass-signal-roll",
  render: () => (
    <a
      href="/klage"
      className="pass-signal-host"
      style={{
        display: "inline-flex",
        padding: "var(--ds-size-6)",
        paddingInlineEnd: "var(--ds-size-15)",
        borderRadius: "var(--ds-border-radius-lg)",
        background: "var(--ds-color-accent-background-tinted)",
        color: "var(--ds-color-accent-text-default)",
        fontWeight: 600,
      }}
    >
      Klag på passering eller faktura
      <span className="pass-signal-roll" style={{ position: "absolute", top: 0, right: 0 }}>
        <SignalMark size="lg" dot={false} fade />
      </span>
    </a>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Det generelle verktøyet: alt med `pass-signal-roll` inni en `pass-signal-host` glir inn fra hjørnet ved peker eller fokus.",
      },
    },
  },
};
