// Mock data for the «Skjermer» stories. Facts come from content/autopass-no (fetched 2026-12-01)
// and the Sanity seed; no Next or Sanity imports, so the screens render in Storybook alone.
import {
  type AudienceDoor,
  bpsCompanies,
  type FooterLinkGroup,
  Illustration,
  type InvoiceSender,
  type NavGroup,
  PrikkenIcon,
  type Task,
  type WhoDoesWhatRole,
} from "@autopass/ui";

/** Logos served by Storybook from docs/concept/brand at /brand. */
export const brand = {
  autopass: "/brand/autopass-logo.svg",
  ferde: "/brand/bps/ferde.png",
  fjellinjen: "/brand/bps/fjellinjen.png",
  vegfinans: "/brand/bps/vegfinans.png",
  vegamot: "/brand/bps/vegamot.png",
  bpsnord: "/brand/bps/bpsnord.png",
} as const;

export const companies = bpsCompanies("/brand/bps");

export const navGroups: NavGroup[] = [
  {
    id: "faktura",
    label: "Faktura og betaling",
    links: [
      {
        href: "/faktura",
        label: "Jeg har fått en faktura",
        description: "Hvem sendte den, og hvordan betaler du?",
      },
      { href: "/betaling", label: "Betaling og purring" },
    ],
  },
  {
    id: "brikke",
    label: "Brikke og avtale",
    links: [
      {
        href: "/brikke-og-avtale",
        label: "Skaff brikke og avtale",
        description: "Få rabatt og faktura samlet hos én utsteder",
      },
      { href: "/kjopt-eller-solgt-bil", label: "Har kjøpt eller solgt bil" },
    ],
  },
  {
    id: "fritak",
    label: "Fritak og rabatter",
    links: [
      { href: "/fritak", label: "Søk fritak", description: "For forflytningshemmede og andre" },
      { href: "/priser", label: "Priser og rabatter" },
    ],
  },
  {
    id: "klage",
    label: "Klage",
    links: [{ href: "/klage", label: "Klag på passering eller faktura" }],
  },
  {
    id: "utenlandsk",
    label: "Utenlandsk bilist",
    links: [{ href: "/utenlandsk-bilist", label: "Kjøretøy registrert i utlandet" }],
  },
];

export const footerGroups: FooterLinkGroup[] = [
  {
    id: "ordningen",
    heading: "Om ordningen",
    links: [
      { href: "/om-bompengeordningen", label: "Om bompengeordningen" },
      { href: "/priser", label: "Priser og rabatter" },
    ],
  },
  {
    id: "nettstedet",
    heading: "Om nettstedet",
    links: [
      { href: "/tilgjengelighet", label: "Tilgjengelighetserklæring" },
      { href: "/personvern", label: "Personvern" },
    ],
  },
];

export const languageHrefs = { nb: "/", en: "/en", es: "/es", de: "/de", pl: "/pl" };

/**
 * The eight home tasks in the seeded order (HOME_TASKS), most common first. The first two are
 * the top tasks (TaskGrid featured={2}) and carry their spot illustration, as on the home page.
 */
export const homeTasks: Task[] = [
  {
    id: "faktura",
    href: "/faktura",
    title: "Jeg har fått en faktura",
    description: "Finn ut hvem som sendte den, og hva du kan gjøre.",
    icon: <PrikkenIcon name="receipt" />,
    illustration: <Illustration name="faktura" />,
  },
  {
    id: "finn-bps",
    href: "/finn-bompengeselskap",
    title: "Finn ditt bompengeselskap",
    description: "Skriv postnummeret ditt, så viser vi hvilket selskap som hjelper deg.",
    icon: <PrikkenIcon name="map-pin" />,
    illustration: <Illustration name="postnummer" />,
  },
  {
    id: "fritak",
    href: "/fritak",
    title: "Søk fritak",
    description: "For forflytningshemmede, utrykning, kollektivtrafikk og andre.",
    icon: <PrikkenIcon name="wheelchair" />,
  },
  {
    id: "klage",
    href: "/klage",
    title: "Klag på passering eller faktura",
    description: "Slik klager du, og hvem som behandler klagen.",
    icon: <PrikkenIcon name="scale" />,
  },
  {
    id: "kontakt",
    href: "/kontakt",
    title: "Hvem skal jeg kontakte?",
    description: "Vi finner riktig selskap ut fra hva saken gjelder.",
    icon: <PrikkenIcon name="chat" />,
  },
  {
    id: "brikke",
    href: "/brikke-og-avtale",
    title: "Skaff brikke og avtale",
    description: "Få rabatt og faktura samlet hos én utsteder.",
    icon: <PrikkenIcon name="tag" />,
  },
  {
    id: "eierskifte",
    href: "/kjopt-eller-solgt-bil",
    title: "Har kjøpt eller solgt bil",
    description: "Hva du må gjøre med brikken og avtalen.",
    icon: <PrikkenIcon name="car" />,
  },
  {
    id: "utenlandsk",
    href: "/utenlandsk-bilist",
    title: "Utenlandsk bilist",
    description: "Kjøretøy registrert i utlandet: avtale eller Epass24.",
    icon: <PrikkenIcon name="globe" />,
  },
];

/** The S1 hero's contact button (the kontakt task's title and description). */
export const homeContact = {
  href: "/kontakt",
  label: "Hvem skal jeg kontakte?",
  description: "Vi finner riktig selskap ut fra hva saken gjelder.",
};

/** «Hvem gjør hva?» on S1: the two conditions from canvas HjemDesktop2. */
export const whoForkRoles: WhoDoesWhatRole[] = [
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

export const audienceDoors: AudienceDoor[] = [
  {
    id: "privatperson",
    href: "/kontakt",
    label: "Privatperson",
    description: "Med eller uten avtale",
    icon: <PrikkenIcon name="car" />,
  },
  {
    id: "bedrift",
    href: "/tunge-kjoretoy",
    label: "Bedrift",
    description: "Firmabiler og tunge kjøretøy",
    icon: <PrikkenIcon name="truck" />,
  },
  {
    id: "utenlandsk",
    href: "/utenlandsk-bilist",
    label: "Utenlandsk bilist",
    description: (
      <>
        <span lang="en">Driving in Norway</span> · <span lang="pl">Jazda po Norwegii</span>
      </>
    ),
    icon: <PrikkenIcon name="globe" />,
  },
  {
    id: "fritak",
    href: "/fritak",
    label: "Fritak",
    description: "Forflytningshemmede og andre",
    icon: <PrikkenIcon name="wheelchair" />,
  },
];

export const invoiceSenders: InvoiceSender[] = [
  { id: "fjellinjen", name: "Fjellinjen", kind: "bps", logo: brand.fjellinjen },
  { id: "vegfinans", name: "Vegfinans", kind: "bps", logo: brand.vegfinans },
  { id: "ferde", name: "Ferde", kind: "bps", logo: brand.ferde },
  { id: "vegamot", name: "Vegamot", kind: "bps", logo: brand.vegamot },
  { id: "bpsnord", name: "Bompengeselskap Nord", kind: "bps", logo: brand.bpsnord },
  { id: "flyt", name: "Flyt", kind: "issuer" },
  { id: "autosync", name: "AutoSync", kind: "issuer" },
  { id: "skyttelpass", name: "SkyttelPASS", kind: "issuer" },
  { id: "tolltickets", name: "Tolltickets", kind: "issuer" },
  { id: "oresundpay", name: "ØresundPay", kind: "issuer" },
  { id: "brobizz", name: "BroBizz", kind: "issuer" },
  { id: "ayvens", name: "Ayvens", kind: "issuer" },
  { id: "epass24", name: "Epass24", kind: "foreign" },
];
