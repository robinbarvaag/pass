import type { Meta, StoryObj } from "@storybook/react-vite";
import { PrikkenIcon } from "../patterns/prikken-icon";
import { WhoDoesWhat, type WhoDoesWhatRole } from "./who-does-what";

const roles: WhoDoesWhatRole[] = [
  {
    id: "ordningen",
    title: "AutoPASS-ordningen",
    who: "Statens vegvesen forvalter ordningen",
    summary:
      "Felles regler og teknikk for alle bomstasjoner i Norge. AutoPASS sender aldri SMS eller e-post med betalingskrav.",
    when: "Du vil forstå hvordan bompenger fungerer.",
    link: { href: "/om-bompengeordningen", label: "Om bompengeordningen" },
    mark: <PrikkenIcon name="toll" />,
  },
  {
    id: "utsteder",
    title: "Utstederen din",
    who: "For eksempel Flyt eller SkyttelPASS",
    summary:
      "Gir deg brikke og avtale, og sender fakturaen for alle passeringene dine. Avtalen gjelder i hele landet.",
    when: "Du har brikke og avtale.",
    link: { href: "/kontakt-et-utstederselskap", label: "Finn utstederen din" },
    mark: <PrikkenIcon name="tag" />,
  },
  {
    id: "bps",
    title: "Bompengeselskapet",
    who: "Ett av fem regionale selskaper",
    summary:
      "Eier bomstasjonene og sender faktura i posten når du kjører uten avtale. Svarer på spørsmål om takster og rabatter i sine prosjekter.",
    when: "Du har ikke avtale, eller lurer på takstene i et prosjekt.",
    link: { href: "/finn-ditt-bompengeselskap", label: "Finn ditt bompengeselskap" },
    mark: <PrikkenIcon name="receipt" />,
    emphasis: true,
  },
];

const meta = {
  title: "Signal/Hvem gjør hva",
  component: WhoDoesWhat,
  args: {
    heading: "Avtalen din bestemmer hvem du kontakter",
    intro:
      "Har du brikke og avtale, er det utstederen din. Uten avtale kommer fakturaen i posten fra bompengeselskapet som eier bomstasjonen.",
    action: { href: "/hvem-skal-jeg-kontakte", label: "Finn ut hvem du skal kontakte" },
    roles,
  },
  argTypes: {
    tone: { control: "inline-radio", options: ["sand", "signal-is", "plain"] },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Den sandfargede «Hvem gjør hva»-seksjonen fra forsiden. Den forklarer de tre rollene, AutoPASS-ordningen, utstederen og bompengeselskapet, side om side, bundet sammen av Rett vei-linjen fra «Du» til prikken. Seksjonen svarer på «hvem skal jeg kontakte?» før brukeren må spørre, og sender videre til veiviseren. Ett kort kan løftes fram i navy som det svaret flest leter etter. Selve rutingen skjer alltid i `resolveActor`; denne seksjonen bare forklarer.",
      },
    },
  },
} satisfies Meta<typeof WhoDoesWhat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const SignalIs: Story = {
  name: "På signal-is",
  args: { tone: "signal-is" },
};

export const UtenUthevet: Story = {
  name: "Uten uthevet kort",
  args: { roles: roles.map((role) => ({ ...role, emphasis: false })) },
};

export const MedLogoer: Story = {
  name: "Med logoer",
  args: {
    heading: "Fem regionale bompengeselskaper",
    intro:
      "Bompengeselskapene eier bomstasjonene og sender faktura når du kjører uten avtale. Skriv postnummeret ditt for å finne ditt.",
    action: { href: "/finn-ditt-bompengeselskap", label: "Finn ditt bompengeselskap" },
    roles: [
      {
        id: "fjellinjen",
        title: "Fjellinjen",
        summary: "Blant annet Oslopakke 3.",
        mark: <img src="/brand/bps/fjellinjen.png" alt="" />,
      },
      {
        id: "ferde",
        title: "Ferde",
        summary: "Blant annet Bypakke Bergen og Bypakke Nord-Jæren.",
        mark: <img src="/brand/bps/ferde.png" alt="" />,
      },
      {
        id: "vegamot",
        title: "Vegamot",
        summary: "Blant annet Miljøpakka Trondheim og Bypakke Ålesund.",
        mark: <img src="/brand/bps/vegamot.png" alt="" />,
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          'Logoen er pynt ved siden av navnet (alt=""); navnet i overskriften bærer identiteten.',
      },
    },
  },
};
