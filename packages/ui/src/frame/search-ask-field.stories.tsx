import type { Meta, StoryObj } from "@storybook/react-vite";
import { SearchAskField } from "./search-ask-field";

const meta = {
  title: "Mønstre/Forside/SearchAskField",
  component: SearchAskField,
  parameters: {
    docs: {
      description: {
        component:
          "«Søk eller spør» er en av dørene inn til samme motor som oppgavefliser og postnummerfeltet. Det er et vanlig GET-skjema til søkesiden (/sok, eller /en/sok osv.) med søkeordet i «q», så søket virker uten JavaScript, og resultatet har en egen URL (P4, P5). Hjelpeteksten ber brukeren la være å skrive personopplysninger, fordi vi ikke vil ha dem. Varianten «pill» er feltet fra forsiden (canvas HjemDesktop2 og Hjem): felt og knapp i én avrundet ramme, og fokusringen går rundt hele pillen.",
      },
    },
  },
} satisfies Meta<typeof SearchAskField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const Pille: Story = {
  args: { variant: "pill" },
};

export const PilleSmal: Story = {
  name: "Pille, smal",
  args: { variant: "pill" },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "20rem" }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story:
          "Når feltet er smalt, viser knappen bare forstørrelsesglasset. Ordet «Søk» ligger igjen som knappens navn for skjermleser, og eksempelet i feltet kuttes med «…».",
      },
    },
  },
};

export const MedSokeord: Story = {
  name: "Med søkeord",
  args: { defaultValue: "faktura uten brikke", variant: "pill" },
};

export const Polsk: Story = {
  args: {
    action: "/pl/sok",
    variant: "pill",
    labels: {
      label: "Szukaj lub zapytaj",
      description: "Nie wpisuj danych osobowych, np. numeru PESEL, w wyszukiwarce.",
      placeholder: "Np. „faktura bez nadajnika”",
      submit: "Szukaj",
    },
  },
};
