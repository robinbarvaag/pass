import type { Meta, StoryObj } from "@storybook/react-vite";
import { type RoadStep, RoadSteps } from "./road-steps";
import { Surface } from "./surface";

const soldCar: RoadStep[] = [
  {
    id: "si-opp",
    title: "Si opp brukeravtalen",
    body: "Kontakt utstederen din. Gjør du ikke det, betaler du for passeringene til den nye eieren.",
    link: { href: "/kontakt-et-utstederselskap", label: "Finn utstederen din" },
  },
  {
    id: "fjern-brikke",
    title: "Fjern brikken fra bilen",
    body: "Brikken hører til avtalen din, ikke til bilen. Ta den med deg før du leverer bilen.",
  },
  {
    id: "vent",
    title: "Vent på at oppsigelsen er registrert",
    body: "Det tar normalt én til fem virkedager før oppsigelsen er registrert i AutoPASS Samvirke.",
  },
];

const foreignDriver: RoadStep[] = [
  {
    id: "velg",
    title: "Velg hvordan du vil betale",
    body: "Med en AutoPASS-avtale og brikke får du 20 % rabatt. Med Epass24 kjører du uten brikke og uten rabatt.",
  },
  {
    id: "registrer",
    title: "Registrer kjøretøyet",
    body: "Inngå avtale med en utsteder, eller registrer kjøretøyet hos Epass24.",
    link: { href: "/utenlandsk-bilist/registrer", label: "Se alternativene" },
  },
  {
    id: "kjor",
    title: "Kjør gjennom bomstasjonene",
    body: "Passeringene registreres automatisk. Du slipper oppslagsgebyret for kjøretøy registrert i utlandet.",
  },
];

const meta = {
  title: "Signal/Steg for steg",
  component: RoadSteps,
  args: { steps: soldCar, orientation: "vertical", destination: "Ferdig" },
  argTypes: {
    orientation: { control: "inline-radio", options: ["vertical", "horizontal", "auto"] },
    tone: { control: "inline-radio", options: ["accent", "contrast"] },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Sidetypen «Steg for steg» (PLAN: StepByStepList) lagt langs Rett vei-linjen. Hvert steg er et nummerert stopp på veien med overskrift, forklaring og eventuelt en lenke, og veien ender i prikken: svaret. Bruk den for lengre prosesser som kjøpt eller solgt bil og utenlandsk bilist. Det er en ekte nummerert liste (`<ol>`), så rekkefølgen leses opp; veien og tallene i sirklene er dekor. Med `current` markeres steget brukeren står på med en ring og «Du er her» for skjermleser.",
      },
    },
  },
} satisfies Meta<typeof RoadSteps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SolgtBil: Story = {
  name: "Solgt bil med brikke",
};

export const Horisontal: Story = {
  args: { steps: foreignDriver, orientation: "horizontal", destination: "Ditt kort" },
  parameters: { layout: "padded", viewport: { defaultViewport: "desktop" } },
};

export const Auto: Story = {
  args: { steps: foreignDriver, orientation: "auto", destination: "Ditt kort" },
  parameters: {
    docs: {
      description: {
        story:
          "Følger bredden på beholderen (container query): loddrett under 48rem, vannrett over.",
      },
    },
  },
};

export const NavaerendeSteg: Story = {
  name: "Med nåværende steg",
  args: { current: 2 },
};

export const PaNavy: Story = {
  name: "På navy",
  args: { steps: foreignDriver, current: 1, destination: "Ditt kort" },
  render: (args) => (
    <Surface tone="navy" shape="rounded" as="div">
      <RoadSteps {...args} />
    </Surface>
  ),
};

export const PaSand: Story = {
  name: "På sand",
  render: (args) => (
    <Surface tone="sand" shape="rounded" as="div">
      <RoadSteps {...args} />
    </Surface>
  ),
};
