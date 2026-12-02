// View types for the assistant (PLAN §6.9). They mirror the wire format in @autopass/assistant
// without depending on it: the UI package stays free of server code.

export type AssistantSourceView = {
  n: number;
  title: string;
  url: string;
  /** Language the source is written in; marked with lang when it differs from the page. */
  lang: string;
};

export type AssistantActorCardView = {
  kind: "actor";
  name: string;
  /** Designsystemet colour key for the company; shown as an edge, never alone. */
  color: string;
  logo?: string;
  reason: string;
  action?: { href: string; label: string; destination: string };
  phone?: string;
  wrongCompanyHref?: string;
};

export type AssistantFlowCardView = {
  kind: "flow";
  title: string;
  href: string;
  prefilled: string[];
};

export type AssistantTollCardView = {
  kind: "toll";
  from: string;
  to: string;
  trip: string;
  withAgreement: number;
  withoutAgreement: number;
  savings: number;
  passages: number;
  incomplete: boolean;
  href: string;
};

export type AssistantCardView =
  | AssistantActorCardView
  | AssistantFlowCardView
  | AssistantTollCardView;

export type AssistantTurnStatus = "streaming" | "done" | "stopped" | "error";

export type AssistantTurnView = {
  id: string;
  /** The question as sent, after masking. */
  question: string;
  answer: string;
  cards: AssistantCardView[];
  sources: AssistantSourceView[];
  status: AssistantTurnStatus;
  /** Personal data replaced before the question left the browser (or on the server). */
  masked: number;
  /** Contact details the server removed because no source had them. */
  removedContacts?: number;
  error?: string;
};

export type AssistantLabels = {
  heading: string;
  /** The short KI tag in the heading row. */
  aiTag: string;
  aiNotice: string;
  /** Shown before the first message (PLAN §6.9). */
  privacyFirst: string;
  noScript: string;
  inputLabel: string;
  followUpLabel: string;
  inputDescription: string;
  placeholder: string;
  send: string;
  stop: string;
  reset: string;
  emptyQuestion: string;
  /** Accessible name of the list of questions and answers. */
  conversation: string;
  youAsked: string;
  answering: string;
  stopped: string;
  ready: string;
  readyWithCards: (cards: number) => string;
  masked: (count: number) => string;
  removedContacts: string;
  sources: string;
  /** «på norsk» after a source written in another language than the page. */
  inLanguage: (lang: string) => string;
  sourceLabel: (n: number, title: string) => string;
  cards: string;
  actorEyebrow: string;
  why: string;
  wrongCompany: string;
  leaving: (destination: string) => string;
  phone: string;
  flowEyebrow: string;
  flowAction: string;
  flowPrefilled: string;
  tollEyebrow: string;
  withAgreement: string;
  withoutAgreement: string;
  savings: (kroner: string) => string;
  passages: (n: number) => string;
  incomplete: string;
  tollAction: string;
  kroner: (value: number) => string;
};

export const ASSISTANT_LABELS_NB: AssistantLabels = {
  heading: "Spør assistenten",
  aiTag: "KI",
  aiNotice: "Svar laget med KI. Sjekk viktige ting hos selskapet.",
  privacyFirst:
    "Ikke skriv personopplysninger, som fødselsnummer, registreringsnummer, e-post eller telefonnummer. Vi lagrer ikke samtalen, og den forsvinner når du lukker fanen.",
  noScript:
    "Assistenten trenger JavaScript. Søkeresultatene over virker uten, og «Hvem skal jeg kontakte?» finner riktig selskap.",
  inputLabel: "Hva vil du spørre om?",
  followUpLabel: "Still et oppfølgingsspørsmål",
  inputDescription: "Ikke skriv personopplysninger.",
  placeholder: "F.eks. «Hva om jeg har brikke?»",
  send: "Spør",
  stop: "Stopp",
  reset: "Ny samtale",
  emptyQuestion: "Skriv et spørsmål først.",
  conversation: "Samtalen",
  youAsked: "Du spurte",
  answering: "Assistenten svarer …",
  stopped: "Du stoppet svaret.",
  ready: "Svar klart.",
  readyWithCards: (n) => `Svar klart, med ${n === 1 ? "ett handlingskort" : `${n} handlingskort`}.`,
  masked: (n) =>
    n === 1
      ? "Vi fjernet én personopplysning før spørsmålet ble sendt."
      : `Vi fjernet ${n} personopplysninger før spørsmålet ble sendt.`,
  removedContacts:
    "Vi fjernet kontaktinformasjon som ikke står i kildene våre. Bruk kortet eller kildene.",
  sources: "Kilder",
  inLanguage: (lang) => (lang === "nb" || lang === "nn" ? "på norsk" : `på ${lang}`),
  sourceLabel: (n, title) => `Kilde ${n}: ${title}`,
  cards: "Det du kan gjøre nå",
  actorEyebrow: "Dette selskapet kan hjelpe deg",
  why: "Hvorfor",
  wrongCompany: "Feil selskap?",
  leaving: (d) => `Du forlater autopass.no og går til ${d}.`,
  phone: "Telefon",
  flowEyebrow: "Veiviser",
  flowAction: "Start veiviseren",
  flowPrefilled: "Vi har fylt inn",
  tollEyebrow: "Estimat",
  withAgreement: "med brikke og avtale",
  withoutAgreement: "Uten avtale",
  savings: (kr) => `Spar ${kr} med avtale`,
  passages: (n) => (n === 1 ? "1 bomstasjon" : `${n} bomstasjoner`),
  incomplete: "Noen bomstasjoner mangler takst og er ikke regnet med.",
  tollAction: "Se hele utregningen",
  kroner: (v) => `${new Intl.NumberFormat("nb-NO").format(v)} kr`,
};
