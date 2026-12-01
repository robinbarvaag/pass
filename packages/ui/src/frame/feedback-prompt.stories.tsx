import type { Meta, StoryObj } from "@storybook/react-vite";
import { FeedbackPrompt } from "./feedback-prompt";

const meta = {
  title: "Mønstre/Tillit/FeedbackPrompt",
  component: FeedbackPrompt,
  args: { page: "/faktura" },
  parameters: {
    docs: {
      description: {
        component:
          "«Fant du det du lette etter?» nederst på utfall og referansesider. To knapper i et GET-skjema: svaret telles per side og sender ingen identitet, ingen informasjonskapsler og ingen sporing. Etter svaret sendes brukeren tilbake og ser en takk.",
      },
    },
  },
} satisfies Meta<typeof FeedbackPrompt>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Sporsmal: Story = { name: "Spørsmål" };

export const Besvart: Story = { args: { answered: true } };

export const Spansk: Story = {
  args: {
    action: "/es/opinion",
    labels: {
      question: "¿Has encontrado lo que buscabas?",
      yes: "Sí",
      no: "No",
      privacy: "La respuesta es anónima. Solo guardamos sí o no para esta página.",
    },
  },
};
