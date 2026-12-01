import type { Meta, StoryObj } from "@storybook/react-vite";
import { QuestionStep } from "./question-step";

const meta = {
  title: "Mønstre/Flyt/QuestionStep",
  component: QuestionStep,
  parameters: {
    docs: {
      description: {
        component:
          "Ett spørsmål per skjerm (P2), med det vanligste svaret først og «Vet ikke» med et hint der brukeren kan være usikker. Vi spør om fakta, ikke identitet (P9). Tidligere svar følger med i skjulte felt (`carry`), så hele veiviseren lever i URL-en og virker uten JavaScript (P4, P5). Signalstegene viser hvor langt du har kommet. Bruk det inne i FlowShell når siden trenger personvernmerknad eller intro.",
      },
    },
  },
  args: {
    name: "avtale",
    question: "Har du avtale om bompengebrikke?",
    hint: "Har du en brikke i frontruten, har du som regel også en avtale.",
    action: "/kontakt",
    carry: { oppgave: "kontakt" },
    step: { current: 1, total: 3 },
    backHref: "/",
    options: [
      { value: "ja", label: "Ja, jeg har brikke og avtale" },
      { value: "nei", label: "Nei, jeg har ikke avtale" },
      {
        value: "vet-ikke",
        label: "Jeg vet ikke",
        description: "Se på fakturaen: står det en utsteder øverst, har du avtale.",
      },
    ],
  },
} satisfies Meta<typeof QuestionStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Avtale: Story = {};

export const Besvart: Story = {
  args: { defaultValue: "nei" },
};

export const MedFeil: Story = {
  name: "Med feil",
  args: { error: "Velg ett av alternativene." },
};

export const Kjoretoy: Story = {
  name: "Fakta, ikke identitet",
  parameters: {
    docs: {
      description: {
        story:
          "P9: Vi spør hva som står i vognkortet, ikke om du er «næringsdrivende». Da kan alle svare.",
      },
    },
  },
  args: {
    name: "vekt",
    question: "Er kjøretøyet over 3,5 tonn?",
    hint: "Det står i vognkortet, felt F.2 (tillatt totalvekt).",
    action: "/kontakt",
    carry: { oppgave: "kontakt", avtale: "ja" },
    step: { current: 2, total: 3 },
    backHref: "/kontakt?oppgave=kontakt",
    options: [
      { value: "nei", label: "Nei, 3 500 kg eller mindre" },
      { value: "ja", label: "Ja, over 3 500 kg" },
      {
        value: "vet-ikke",
        label: "Jeg vet ikke",
        description: "Personbiler er nesten alltid under.",
      },
    ],
  },
};

export const UtenSteg: Story = {
  name: "Uten steg og tilbake",
  render: (args) => {
    const { step: _step, backHref: _backHref, ...rest } = args;
    return <QuestionStep {...rest} />;
  },
};
