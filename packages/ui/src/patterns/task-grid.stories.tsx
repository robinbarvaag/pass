import type { Meta, StoryObj } from "@storybook/react-vite";
import { PrikkenIcon } from "./prikken-icon";
import { type Task, TaskGrid, TaskTile } from "./task-grid";

// The eight home tasks (S1), in the user's words (P1).
const homeTasks: Task[] = [
  {
    id: "faktura",
    href: "/faktura",
    title: "Jeg har fått en faktura",
    description: "Hvem sendte den, og hvordan betaler du?",
    icon: <PrikkenIcon name="receipt" />,
  },
  {
    id: "finn-selskap",
    href: "/finn-bompengeselskap",
    title: "Finn ditt bompengeselskap",
    description: "Skriv postnummeret ditt",
    icon: <PrikkenIcon name="map-pin" />,
  },
  {
    id: "brikke",
    href: "/brikke-og-avtale",
    title: "Skaff brikke og avtale",
    description: "Spar opptil 20 % på passeringene",
    icon: <PrikkenIcon name="tag" />,
  },
  {
    id: "fritak",
    href: "/fritak",
    title: "Søk fritak",
    description: "For forflytningshemmede og andre",
    icon: <PrikkenIcon name="wheelchair" />,
  },
  {
    id: "klage",
    href: "/klage",
    title: "Klag på passering eller faktura",
    description: "Vi viser deg hvem som behandler klagen",
    icon: <PrikkenIcon name="scale" />,
  },
  {
    id: "kjopt-solgt",
    href: "/kjopt-eller-solgt-bil",
    title: "Kjøpt eller solgt bil",
    description: "Avtalen følger ikke bilen",
    icon: <PrikkenIcon name="car" />,
  },
  {
    id: "utenlandsk",
    href: "/utenlandsk-bilist",
    title: "Kjøre i Norge med utenlandsk bil",
    description: "Kjøretøy registrert i utlandet",
    icon: <PrikkenIcon name="globe" />,
  },
  {
    id: "priser",
    href: "/priser-og-rabatter",
    title: "Priser og rabatter",
    description: "Hva koster passeringen, og hvem får rabatt?",
    icon: <PrikkenIcon name="coins" />,
  },
];

const meta = {
  title: "Mønstre/Forside/TaskGrid",
  component: TaskGrid,
  args: { tasks: homeTasks, headingLevel: 2 },
  parameters: {
    docs: {
      description: {
        component:
          "Oppgaveflisene er forsidens viktigste dør (P1 «Oppgaven først»). Hver flis er én lenke med et Prikken-ikon i en hvit firkant, tittel med brukerens ord og en kort forklaring. Når du peker på flisen eller gir den fokus, ruller signalbuene ut fra hjørnet (egenart 5). Ved redusert bevegelse vises bare tilstanden. Bruk på forsiden og målgruppesider; maks åtte fliser.",
      },
    },
  },
} satisfies Meta<typeof TaskGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AlleOppgaver: Story = { name: "Alle åtte oppgaver" };

export const Mobil: Story = {
  globals: { viewport: { value: "mobil", isRotated: false } },
};

export const UtenIkoner: Story = {
  args: {
    tasks: homeTasks.slice(0, 4).map(({ icon: _icon, ...task }) => task),
  },
  parameters: {
    docs: { description: { story: "Uten ikon faller flisen tilbake til tittel og tekst." } },
  },
};

export const EnFlis: Story = {
  render: () => (
    <div style={{ maxInlineSize: "24rem" }}>
      <TaskTile
        href="/fritak"
        title="Søk fritak"
        description="For forflytningshemmede og andre"
        icon={<PrikkenIcon name="wheelchair" />}
        headingLevel={2}
      />
    </div>
  ),
};
