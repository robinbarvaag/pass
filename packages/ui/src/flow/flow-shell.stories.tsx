import { Paragraph } from "@digdir/designsystemet-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PostcodeField } from "../patterns/postcode-field";
import { QuestionStep } from "../patterns/question-step";
import { FlowShell } from "./flow-shell";
import { InvoiceSenderPicker } from "./invoice-sender-picker";
import { PostcodeResult } from "./postcode-result";
import { bpsSenders, foreignSenders, issuerSenders } from "./story-data";

const privacy = (
  <Paragraph data-size="sm">
    Vi lagrer ikke postnummeret ditt. Det brukes bare til å finne riktig selskap.
  </Paragraph>
);

const meta = {
  title: "Mønstre/Flyt/FlowShell",
  component: FlowShell,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Rammen rundt ett steg i en veiviser (S2 Postnr). Rekkefølgen er alltid den samme: tilbake-lenke, signalsteg (prikken er deg, buene er stegene), spørsmålet som h1, en kort forklaring, skjemaet og til slutt en personvernmerknad. Én kolonne på maks 40rem, så linjene er lette å lese på alle skjermer. Bruk rammen for alle veiviser-steg (P2: ett spørsmål per skjerm). Når skjemaet selv har spørsmålet som legend (f.eks. InvoiceSenderPicker), utelater du `title` så siden ikke får to overskrifter for samme spørsmål.",
      },
    },
  },
  args: {
    title: "Hvor er du folkeregistrert?",
    intro:
      "Fritak for forflytningshemmede søkes hos bompengeselskapet der du bor. Skriv postnummeret ditt, så finner vi det.",
    step: { current: 1, total: 2, title: "Finn ditt bompengeselskap" },
    backHref: "/fritak",
    aside: privacy,
    children: <PostcodeField action="/fritak/finn-bompengeselskap" label="Postnummer" />,
  },
} satisfies Meta<typeof FlowShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Postnummer: Story = {};

export const PostnummerMedTreff: Story = {
  name: "Postnummer med treff",
  args: {
    step: { current: 2, total: 2, title: "Finn ditt bompengeselskap" },
    children: (
      <>
        <PostcodeField
          action="/fritak/finn-bompengeselskap"
          label="Postnummer"
          defaultValue="5003"
          submitLabel="Vis hvem som hjelper deg"
        />
        <PostcodeResult
          status="found"
          postcode="5003"
          place="Bergen"
          municipality="Bergen kommune"
          changeHref="/fritak/finn-bompengeselskap"
        />
      </>
    ),
  },
};

export const PostnummerMedFeil: Story = {
  name: "Postnummer med feil",
  args: {
    children: (
      <PostcodeField
        action="/fritak/finn-bompengeselskap"
        label="Postnummer"
        defaultValue="0101"
        error="0101 er et postboksnummer. Skriv postnummeret til adressen der du bor."
      />
    ),
  },
};

export const SporsmalSomLegend: Story = {
  name: "Spørsmålet som legend (faktura)",
  parameters: {
    docs: {
      description: {
        story:
          "S4: Spørsmålet står i skjemaets legend som h1, så rammen har ingen egen tittel. Personvernmerknaden er erstattet med et svindelvarsel.",
      },
    },
  },
  args: {
    title: undefined,
    intro: undefined,
    step: { current: 1, total: 2, title: "Jeg har fått en faktura" },
    backHref: "/",
    aside: (
      <Paragraph data-size="sm">
        Står det AutoPASS som avsender på en SMS eller e-post med betalingskrav, er det svindel.
      </Paragraph>
    ),
    children: (
      <InvoiceSenderPicker
        senders={[...bpsSenders, ...issuerSenders, ...foreignSenders]}
        action="/faktura/svar"
      />
    ),
  },
};

export const MedSporsmalssteg: Story = {
  name: "Med spørsmålssteg",
  args: {
    title: undefined,
    intro: undefined,
    step: { current: 1, total: 3, title: "Hvem skal jeg kontakte?" },
    backHref: "/",
    aside: undefined,
    children: (
      <QuestionStep
        name="avtale"
        question="Har du avtale om bompengebrikke?"
        hint="Har du en brikke i frontruten, har du som regel også en avtale."
        action="/kontakt"
        options={[
          { value: "ja", label: "Ja, jeg har brikke og avtale" },
          { value: "nei", label: "Nei, jeg har ikke avtale" },
          {
            value: "vet-ikke",
            label: "Jeg vet ikke",
            description: "Se på fakturaen: står det en utsteder øverst, har du avtale.",
          },
        ]}
      />
    ),
  },
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil" } },
};
