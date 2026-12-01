import type { Meta, StoryObj } from "@storybook/react-vite";
import { AnswerSummary } from "./answer-summary";

const meta = {
  title: "Mønstre/Utfall/AnswerSummary",
  component: AnswerSummary,
  parameters: {
    docs: {
      description: {
        component:
          "«Dine svar» på utfallssiden. Viser hvorfor vi landet her, og lar deg endre ett svar uten å begynne på nytt (P6). Hver «Endre»-lenke peker tilbake til steget med svarene i URL-en, og har spørsmålet med i lenketeksten for skjermlesere. Svar som ikke kan endres (f.eks. oppgaven du valgte på forsiden) får ingen lenke.",
      },
    },
  },
  args: {
    answers: [
      { question: "Hva gjelder det?", answer: "Fritak for forflytningshemmede" },
      {
        question: "Postnummer",
        answer: "5003 Bergen",
        changeHref: "/fritak/forflytningshemmet?steg=postnr&postnr=5003",
      },
      {
        question: "Parkeringstillatelse",
        answer: "Ja",
        changeHref: "/fritak/forflytningshemmet?steg=vilkar&postnr=5003",
      },
      {
        question: "Avtale med utsteder",
        answer: "Ja",
        changeHref: "/fritak/forflytningshemmet?steg=vilkar&postnr=5003",
      },
    ],
  },
} satisfies Meta<typeof AnswerSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Fritak: Story = {};

export const Faktura: Story = {
  args: {
    answers: [
      { question: "Hva gjelder det?", answer: "Jeg har fått en faktura" },
      {
        question: "Avsender på fakturaen",
        answer: "Fjellinjen",
        changeHref: "/faktura?avsender=fjellinjen",
      },
    ],
  },
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil" } },
};
