import type { Meta, StoryObj } from "@storybook/react-vite";
import { LanguageSwitcher } from "./language-switcher";

const allLanguages = { nb: "/", en: "/en", es: "/es", de: "/de", pl: "/pl" };

const meta = {
  title: "Mønstre/Ramme/LanguageSwitcher",
  component: LanguageSwitcher,
  args: { current: "nb", hrefs: allLanguages },
  parameters: {
    docs: {
      description: {
        component:
          "Språkvelgeren er vanlige lenker til samme side på norsk, engelsk, spansk, tysk og polsk. Språknavnet står på sitt eget språk med lang og hreflang, så skjermlesere uttaler det riktig. Gjeldende språk er merket med aria-current og en hake, ikke bare farge. Finnes ikke siden på et språk, vises ikke lenken (aldri blindvei, P6).",
      },
    },
  },
} satisfies Meta<typeof LanguageSwitcher>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Norsk: Story = {};

export const Polsk: Story = { args: { current: "pl" } };

export const DelvisOversatt: Story = {
  args: { current: "nb", hrefs: { en: "/en/invoice", pl: "/pl/faktura" } },
  parameters: {
    docs: { description: { story: "Siden finnes bare på norsk, engelsk og polsk." } },
  },
};

export const Stablet: Story = { args: { variant: "stacked" } };
