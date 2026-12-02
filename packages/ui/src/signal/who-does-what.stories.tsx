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
    frame: true,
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

/** The two conditions from canvas HjemDesktop2. */
const forkRoles: WhoDoesWhatRole[] = [
  {
    id: "utsteder",
    condition: "Med avtale",
    title: "Utstederen din",
    who: "f.eks. Flyt eller SkyttelPASS",
  },
  {
    id: "bompengeselskap",
    condition: "Uten avtale",
    title: "Bompengeselskapet som eier bomstasjonen",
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
          "Den sandfargede «Hvem gjør hva»-seksjonen fra forsiden. Den forklarer de tre rollene, AutoPASS-ordningen, utstederen og bompengeselskapet, side om side, bundet sammen av Rett vei-linjen fra «Du» til prikken. Seksjonen svarer på «hvem skal jeg kontakte?» før brukeren må spørre, og sender videre til veiviseren. Ett kort kan løftes fram i navy som det svaret flest leter etter. Den har tre oppsett: «list» med fulle kort langs en loddrett vei som svinger av inn i hvert kort (en rolle med `frame`, AutoPASS-ordningen, er et skilt veien går under, ikke en avkjøring), «diagonal» (forsiden) der én vei faller skrått fra «Du» og kortene står trinnvis langs den, og «fork» der veien fra «Du» deler seg i en Y med én gren og ett kort per vilkår, og hver gren ender i sin egen prikk. Gaffelen viser det som faktisk skjer: du går ikke innom alle rollene, avtalen avgjør hvilken vei du tar. Stiplene «kjører» mot kortene når seksjonen scrolles inn, med mindre brukeren har bedt om redusert bevegelse. Veien er pynt; kortene er en liste, og vilkåret («Med avtale», «Uten avtale») står i teksten, så fargen aldri bærer meningen alene. Selve rutingen skjer alltid i `resolveActor`; denne seksjonen bare forklarer.",
      },
    },
  },
} satisfies Meta<typeof WhoDoesWhat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const Diagonal: Story = {
  name: "Skrå vei (forsiden)",
  args: { layout: "diagonal", roles: forkRoles },
  globals: { viewport: { value: "desktop", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Oppsettet fra forsiden (lerretet HjemDesktop2): «Du» øverst i hjørnet, og én vei som faller skrått bak kortene til motsatt hjørne. Kortene står trinnvis langs veien, og det navy kortet «Uten avtale» står sist, ved enden. Når det er smalt, blir det samme loddrette fil med avkjøringer som gaffelen.",
      },
    },
  },
};

export const DiagonalMobil: Story = {
  name: "Skrå vei på mobil",
  args: { layout: "diagonal", roles: forkRoles },
  globals: { viewport: { value: "mobil", isRotated: false } },
};

export const Gaffel: Story = {
  name: "Gaffel",
  args: { layout: "fork", roles: forkRoles },
  globals: { viewport: { value: "desktop", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Gaffelen: «Du» øverst, veien deler seg, og hver gren lander midt på sitt kort. Delingen tegnes i en egen rad over kortene, så grenene treffer kortene uansett hvor mye tekst de har.",
      },
    },
  },
};

export const GaffelMobil: Story = {
  name: "Gaffel på mobil",
  args: { layout: "fork", roles: forkRoles },
  globals: { viewport: { value: "mobil", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Når det er smalt, legger kortene seg under hverandre. Veien går ned langs kanten og svinger av inn i hvert kort, som en avkjøring; ved det siste kortet slutter den.",
      },
    },
  },
};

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
