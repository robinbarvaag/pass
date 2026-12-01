import { Link, Paragraph } from "@digdir/designsystemet-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { OutcomeHeader, ShortAnswer } from "./outcome-header";

const meta = {
  title: "Mønstre/Utfall/OutcomeHeader",
  component: OutcomeHeader,
  subcomponents: { ShortAnswer },
  parameters: {
    docs: {
      description: {
        component:
          "Toppen av hver utfallsside (P3: konklusjon først). Konklusjonen står i h1 med brukerens ord, og rett under kommer det korte svaret (ShortAnswer) i en navy boks, maks 300 tegn, slik at det er det første du leser og det som vises når lenken deles. «Full signal»-båndet er logoens kort med tre lysende buer: det vises bare når riktig selskap er funnet, og buene tennes én etter én (ikke ved redusert bevegelse).",
      },
    },
  },
  args: {
    eyebrow: "Svar · fritak",
    title: "Ferde behandler søknaden din",
    signal: { current: 2, total: 2, done: true, title: "Vi har funnet riktig selskap" },
    backHref: "/fritak/forflytningshemmet?steg=postnr&postnr=5003",
    backLabel: "Endre postnummer (5003)",
    children: (
      <ShortAnswer>
        Du er folkeregistrert i Bergen. Fritak for forflytningshemmede i Bypakke Bergen søkes hos
        Ferde. Du trenger parkeringstillatelsen og avtale med en AutoPASS-utsteder i samme navn.
      </ShortAnswer>
    ),
  },
} satisfies Meta<typeof OutcomeHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FritakFerde: Story = { name: "Fritak hos Ferde" };

export const FakturaFjellinjen: Story = {
  name: "Faktura fra Fjellinjen",
  args: {
    eyebrow: "Svar · uten avtale",
    title: "Fjellinjen sendte fakturaen",
    signal: { current: 1, total: 1, done: true, title: "Vi har funnet riktig selskap" },
    backHref: "/faktura",
    backLabel: "Velg en annen avsender",
    children: (
      <ShortAnswer>
        <Paragraph>
          Du har ikke brikkeavtale. Da får du fakturaen i posten fra bompengeselskapet som eier
          bomstasjonen du passerte, med vanlig takst og uten gebyr.
        </Paragraph>
        <Paragraph>
          <Link href="/spar-med-avtale">Spar opptil 20 % med avtale</Link>
        </Paragraph>
      </ShortAnswer>
    ),
  },
};

export const EttSporsmalTil: Story = {
  name: "Ett spørsmål til",
  parameters: {
    docs: {
      description: {
        story:
          "Når svaret ikke er klart ennå: ingen «Full signal», og ShortAnswer i den lyse varianten (signal-is).",
      },
    },
  },
  args: {
    eyebrow: "Nesten der",
    title: "Har du brikke i bilen?",
    signal: undefined,
    backHref: "/faktura",
    backLabel: "Tilbake",
    children: (
      <ShortAnswer variant="subtle" label="Derfor spør vi">
        Med brikke og avtale kommer fakturaen fra utstederen din. Uten avtale kommer den i posten
        fra bompengeselskapet. Står det noe helt annet øverst, kan det være svindel.
      </ShortAnswer>
    ),
  },
};

export const KortSvarAlene: Story = {
  name: "ShortAnswer alene",
  render: () => (
    <div style={{ maxInlineSize: "40rem" }}>
      <ShortAnswer>
        Epass24 håndterer passeringer for utenlandske kjøretøy som er registrert hos dem.
      </ShortAnswer>
    </div>
  ),
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil" } },
};
