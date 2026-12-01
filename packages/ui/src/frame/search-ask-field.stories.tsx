import type { Meta, StoryObj } from "@storybook/react-vite";
import { SearchAskField } from "./search-ask-field";

const meta = {
  title: "Mønstre/Forside/SearchAskField",
  component: SearchAskField,
  parameters: {
    docs: {
      description: {
        component:
          "«Søk eller spør» er en av dørene inn til samme motor som oppgavefliser og postnummerfeltet. Det er et vanlig GET-skjema, så søket virker uten JavaScript, og resultatet har en egen URL (P4, P5). Hjelpeteksten ber brukeren la være å skrive personopplysninger, fordi vi ikke vil ha dem.",
      },
    },
  },
} satisfies Meta<typeof SearchAskField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const MedSokeord: Story = {
  name: "Med søkeord",
  args: { defaultValue: "faktura uten brikke" },
};

export const Polsk: Story = {
  args: {
    action: "/pl/szukaj",
    labels: {
      label: "Szukaj lub zapytaj",
      description: "Nie wpisuj danych osobowych, np. numeru PESEL, w wyszukiwarce.",
      placeholder: "Np. „faktura bez nadajnika”",
      submit: "Szukaj",
    },
  },
};
