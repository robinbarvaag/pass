import type { Meta, StoryObj } from "@storybook/react-vite";
import { Illustration } from "../illustrations/illustration";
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
    illustration: <Illustration name="faktura" />,
  },
  {
    id: "finn-selskap",
    href: "/finn-bompengeselskap",
    title: "Finn ditt bompengeselskap",
    description: "Skriv postnummeret ditt",
    icon: <PrikkenIcon name="map-pin" />,
    illustration: <Illustration name="postnummer" />,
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
          "Oppgaveflisene er forsidens viktigste dør (P1 «Oppgaven først»). Hver flis er én lenke med et Prikken-ikon i en hvit firkant, tittel med brukerens ord og en kort forklaring. Når du peker på flisen eller gir den fokus, ruller signalbuene ut fra hjørnet (egenart 5). Ved redusert bevegelse vises bare tilstanden. Bruk på forsiden og målgruppesider; maks åtte fliser.\n\n**Rutenett:** fire, to eller én i bredden, aldri tre, så åtte fliser alltid fyller hele rader. I fire kolonner står ikonet over tittelen, slik at ikon, tittel og tekst har én venstrekant.\n\n**Toppoppgaver** (`featured`): de første oppgavene får bred flis på signal-is med spot-illustrasjonen i stedet for ikonet. Rekkefølgen bestemmer, så legg de vanligste først (P2). Forsiden bruker to: de deler første rad, og de seks andre står tre i bredden. `TASK_ILLUSTRATIONS` gir illustrasjonen til hvert ikon; eierskifte har ingen ennå.",
      },
    },
  },
} satisfies Meta<typeof TaskGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AlleOppgaver: Story = { name: "Alle åtte oppgaver" };

/**
 * De to vanligste oppgavene (`featured={2}`) får brede fliser med spot-illustrasjonen. På bred
 * skjerm deler de første rad, og de seks andre står tre i bredden. Rekkefølgen bestemmer hvilke
 * som er toppoppgaver: vanligste først (P2).
 */
export const Toppoppgaver: Story = { args: { featured: 2 } };

export const ToppoppgaverMobil: Story = {
  name: "Toppoppgaver mobil",
  args: { featured: 2 },
  globals: { viewport: { value: "mobil", isRotated: false } },
};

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
