import { Paragraph } from "@digdir/designsystemet-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { EligibilityChecklist, type EligibilityCondition } from "./eligibility-checklist";

const forflytningshemmet: EligibilityCondition[] = [
  {
    id: "parkering",
    label: "Har du parkeringstillatelse for forflytningshemmede?",
    hint: "Kortet du har fått fra kommunen. Det må gjelde i minst to år.",
  },
  {
    id: "avtale",
    label: "Har du avtale med en AutoPASS-utsteder?",
    hint: "Fritaket registreres på brikken, så du må ha brikke og avtale.",
  },
  {
    id: "samme-navn",
    label: "Står tillatelsen og avtalen i samme navn?",
    hint: "Er tillatelsen gitt til et barn under 18 år, kan foresatte stå på avtalen.",
  },
];

const meta = {
  title: "Mønstre/Flyt/EligibilityChecklist",
  component: EligibilityChecklist,
  parameters: {
    docs: {
      description: {
        component:
          "Fritak: hva som må være på plass før du søker. Som liste forbereder den deg («Dette må være på plass»), og kan vise «Oppfylt» / «Ikke oppfylt» med ord når svarene er kjent. Som skjema spør den om ett faktum per vilkår med Ja/Nei (P9: spør om fakta, ikke identitet), og utfallssiden avgjør. Feil samles øverst med lenker til hvert spørsmål.",
      },
    },
  },
  args: {
    conditions: forflytningshemmet,
  },
} satisfies Meta<typeof EligibilityChecklist>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Sjekkliste: Story = {
  args: {
    intro: (
      <Paragraph>
        Gjelder fritak for forflytningshemmede i bomringer rundt byområder, for eksempel Bypakke
        Bergen.
      </Paragraph>
    ),
  },
};

export const MedStatus: Story = {
  name: "Med status",
  args: {
    title: "Slik ser det ut for deg",
    conditions: [
      {
        id: "parkering",
        label: "Parkeringstillatelse for forflytningshemmede",
        hint: "Gyldig til mars 2029",
        met: true,
      },
      { id: "avtale", label: "Avtale med AutoPASS-utsteder", met: false },
      { id: "samme-navn", label: "Tillatelse og avtale i samme navn" },
    ],
  },
};

export const Skjema: Story = {
  args: {
    variant: "form",
    title: "Kan du få fritak?",
    headingLevel: 1,
    action: "/fritak/forflytningshemmet/utfall",
    carry: { postnr: "5003" },
  },
};

export const SkjemaMedFeil: Story = {
  name: "Skjema med feil",
  args: {
    variant: "form",
    title: "Kan du få fritak?",
    headingLevel: 1,
    action: "/fritak/forflytningshemmet/utfall",
    values: { parkering: "ja" },
    errors: {
      avtale: "Svar ja eller nei på om du har avtale med en utsteder.",
      "samme-navn": "Svar ja eller nei på om tillatelsen og avtalen står i samme navn.",
    },
  },
};
