import { isLocale, type Locale } from "@autopass/cms/languages";
import {
  type AppliedRule,
  type Fuel,
  formatKroner,
  GENERAL_ASSUMPTIONS,
  RULE_SUMMARY,
  type RuleCode,
} from "@autopass/toll-engine";
import type { TollCalculatorFormLabels, TollChoice } from "@autopass/ui";

// Strings for /bompengekalkulator. nb and en; es, de and pl fall back to nb and the page marks
// that with lang="nb" (WCAG 3.1.2). Rule texts come from the engine in bokmål; en translates
// them from the rule code and its parameters.

const nbForm: TollCalculatorFormLabels = {
  heading: "Turen din",
  from: "Fra",
  to: "Til",
  placesNote:
    "Prototypen kan bare regne på eksempelsteder. Velg fra listen. Ruten regnes ut på vår server og sendes ikke videre.",
  choosePlace: "Velg sted",
  departure: "Avreise",
  date: "Dato",
  time: "Klokkeslett",
  vehicle: "Kjøretøy",
  fuel: "Drivstoff",
  agreement: "Jeg har brikke og avtale",
  agreementDescription:
    "Vi viser begge prisene uansett. Valget bestemmer bare hvilken som står først.",
  submit: "Regn ut bompenger",
  errorSummary: "Før vi kan regne ut prisen, må du rette dette:",
};

const nb = {
  title: "Bompengekalkulator",
  metaDescription:
    "Se omtrent hva turen koster i bompenger, med og uten brikke og avtale. Prototype med eksempelsteder.",
  eyebrow: "Estimat",
  intro:
    "Velg hvor du kjører, når du drar og hva du kjører. Du får prisen med og uten brikke og avtale, og hver bomstasjon på veien.",
  prototype: "Prototype med eksempeldata",
  form: nbForm,
  vehicles: [
    { value: "personbil", label: "Personbil", description: "Takstgruppe 1" },
    { value: "varebil", label: "Varebil under 3,5 tonn", description: "Takstgruppe 1" },
    {
      value: "tung",
      label: "Lastebil eller buss over 3,5 tonn",
      description: "Takstgruppe 2. Vekten står i vognkortet, felt F.2.",
    },
  ] as TollChoice[],
  fuels: [
    { value: "fossil", label: "Bensin eller diesel" },
    { value: "el", label: "Elbil" },
    { value: "hydrogen", label: "Hydrogen" },
    { value: "hybrid", label: "Ladbar hybrid" },
  ] as TollChoice[],
  privacy:
    "Vi lagrer ikke hvor du skal. Det du velger, blir bare brukt til å regne ut prisen, og ingenting sendes til andre.",
  errors: {
    from: "Velg hvor du kjører fra.",
    to: "Velg hvor du skal.",
    same: "Fra og til er samme sted. Velg et annet sted å kjøre til.",
    date: "Skriv en gyldig dato, for eksempel 2026-12-03.",
    time: "Skriv et klokkeslett, for eksempel 07:30.",
  },
  placeholder: {
    heading: "Prisen kommer her",
    text: "Velg fra og til, og trykk «Regn ut bompenger». Eller prøv en av disse turene:",
  },
  /** The door from the home page (PLAN §6.2, item 5). */
  teaser: {
    eyebrow: "Bompengekalkulator",
    heading: "Hva koster turen?",
    text: "Velg hvor du kjører fra og til, og se prisen med og uten brikke, bomstasjon for bomstasjon.",
    action: "Regn ut turen",
    examples: "Prøv for eksempel:",
  },
  arrow: "til",
  routeName: (from: string, to: string) => `${from} – ${to}`,
  withAgreement: "med brikke og avtale",
  withoutAgreement: "uten avtale",
  otherWith: (kr: string) => `Med brikke og avtale: ${kr}`,
  otherWithout: (kr: string) => `Uten avtale: ${kr}`,
  kr: "kr",
  stations: (n: number) => (n === 1 ? "1 bomstasjon" : `${n} bomstasjoner`),
  km: (km: string) => `${km} km`,
  minutes: (min: number) =>
    min < 60 ? `ca. ${min} min` : `ca. ${Math.floor(min / 60)} t ${min % 60} min`,
  departs: (when: string) => `Avreise ${when}`,
  noStations: {
    label: "Ingen bomstasjoner på denne strekningen",
    eyebrow: "Godt å vite",
    fact: "En annen vei kan koste",
    text: "Ruten vi har regnet ut, passerer ingen bomstasjoner som tar betalt i denne retningen. Kjører du en annen vei eller motsatt vei, kan du passere bomstasjoner.",
  },
  savings: {
    eyebrow: "Spar med avtale",
    fact: (kr: string) => `Spar ${kr} med avtale`,
    text: (withKr: string, withoutKr: string) =>
      `På denne turen betaler du ${withKr} med brikke og avtale, og ${withoutKr} uten.`,
    action: "Skaff brikke og avtale",
    heavyFact: "Ingen rabatt for takstgruppe 2",
    heavyText:
      "Kjøretøy over 3,5 tonn får ikke brikkerabatt. Brukes kjøretøyet i næring, må det likevel ha brikke og avtale.",
    heavyHourRule: "Takstgruppe 2 får ikke brikkerabatt; det du sparer, kommer av timesregelen.",
  },
  passages: {
    heading: (n: number) => (n === 1 ? "Passering" : `Passeringer (${n})`),
    at: "ca. kl.",
    rules: "Regler for passeringen",
    other: (kr: string, withAgreement: boolean) =>
      withAgreement ? `${kr} uten avtale` : `${kr} med avtale`,
    nextDay: "neste dag",
    arrive: (place: string, time: string) => `Fremme i ${place} ca. kl. ${time}`,
    missing: "Pris mangler",
  },
  sketch: "Skisse av ruten med bomstasjonene. Listen over passeringer sier det samme i tekst.",
  how: {
    summary: "Slik regnet vi",
    assumption: "Antakelse",
    general: "Gjelder alle beregninger",
    withAgreement: "Med brikke og avtale",
    withoutAgreement: "Uten avtale",
  },
  note: {
    badge: "Estimat",
    priceDate: (date: string) =>
      `Takster fra NVDB, hentet ${date}. Fakturaen fra bompengeselskapet eller utstederen din er det som gjelder.`,
    routes:
      "Rutene er eksempeldata fra OpenStreetMap (ODbL), regnet ut én gang med OSRM. I produksjon: selvhostet Valhalla i Norge.",
  },
  unsupported: {
    title: "Denne strekningen har vi ikke i prototypen ennå",
    text: (from: string, to: string) =>
      `Prototypen regner bare på eksempelruter, og ${from} – ${to} er ikke en av dem. Den ferdige kalkulatoren regner ut alle ruter.`,
    listHeading: (from: string) => `Ruter fra ${from} du kan prøve:`,
    allHeading: "Ruter du kan prøve:",
  },
  incomplete:
    "Noen bomstasjoner mangler takst for kjøretøyet ditt i NVDB. De er ikke med i summen.",
  chips: {} as Partial<Record<RuleCode, (r: AppliedRule) => string>>,
  ruleSummary: RULE_SUMMARY as Record<RuleCode, string>,
  general: [...GENERAL_ASSUMPTIONS] as string[],
  dateLocale: "nb-NO",
};

export type CalculatorStrings = typeof nb;

const fuelEn = (fuel: string): string =>
  fuel === "el" ? "Electric" : fuel === "hydrogen" ? "Hydrogen" : "Plug-in hybrid";

const en: CalculatorStrings = {
  ...nb,
  title: "Toll calculator",
  metaDescription:
    "See roughly what a trip costs in road tolls, with and without a tag and agreement. Prototype with example places.",
  eyebrow: "Estimate",
  intro:
    "Choose where you drive, when you leave and what you drive. You get the price with and without a tag and agreement, and every toll station on the way.",
  prototype: "Prototype with example data",
  form: {
    heading: "Your trip",
    from: "From",
    to: "To",
    placesNote:
      "The prototype only works for example places. Choose from the list. The route is calculated on our server and not passed on.",
    choosePlace: "Choose a place",
    departure: "Departure",
    date: "Date",
    time: "Time",
    vehicle: "Vehicle",
    fuel: "Fuel",
    agreement: "I have a tag and an agreement",
    agreementDescription:
      "We show both prices either way. This only decides which one comes first.",
    submit: "Calculate tolls",
    errorSummary: "Before we can calculate the price, please fix this:",
  },
  vehicles: [
    { value: "personbil", label: "Car", description: "Tariff group 1" },
    { value: "varebil", label: "Van up to 3.5 tonnes", description: "Tariff group 1" },
    {
      value: "tung",
      label: "Lorry or bus over 3.5 tonnes",
      description: "Tariff group 2. The weight is in the registration certificate, field F.2.",
    },
  ],
  fuels: [
    { value: "fossil", label: "Petrol or diesel" },
    { value: "el", label: "Electric" },
    { value: "hydrogen", label: "Hydrogen" },
    { value: "hybrid", label: "Plug-in hybrid" },
  ],
  privacy:
    "We do not store where you are going. What you choose is only used to calculate the price, and nothing is passed on.",
  errors: {
    from: "Choose where you are driving from.",
    to: "Choose where you are going.",
    same: "From and to are the same place. Choose another destination.",
    date: "Enter a valid date, for example 2026-12-03.",
    time: "Enter a time, for example 07:30.",
  },
  placeholder: {
    heading: "The price will appear here",
    text: "Choose from and to, then press «Calculate tolls». Or try one of these trips:",
  },
  teaser: {
    eyebrow: "Toll calculator",
    heading: "What does the trip cost?",
    text: "Choose where you drive from and to, and see the price with and without a tag, toll station by toll station.",
    action: "Calculate your trip",
    examples: "Try for example:",
  },
  arrow: "to",
  withAgreement: "with tag and agreement",
  withoutAgreement: "without agreement",
  otherWith: (kr) => `With tag and agreement: ${kr}`,
  otherWithout: (kr) => `Without agreement: ${kr}`,
  stations: (n) => (n === 1 ? "1 toll station" : `${n} toll stations`),
  minutes: (min) =>
    min < 60 ? `about ${min} min` : `about ${Math.floor(min / 60)} h ${min % 60} min`,
  departs: (when) => `Departure ${when}`,
  noStations: {
    label: "No toll stations on this route",
    eyebrow: "Good to know",
    fact: "Another road may cost",
    text: "The route we calculated passes no toll stations that charge in this direction. Another road, or the opposite direction, may pass toll stations.",
  },
  savings: {
    eyebrow: "Save with an agreement",
    fact: (kr) => `Save ${kr} with an agreement`,
    text: (withKr, withoutKr) =>
      `On this trip you pay ${withKr} with a tag and agreement, and ${withoutKr} without.`,
    action: "Get a tag and an agreement",
    heavyFact: "No discount for tariff group 2",
    heavyText:
      "Vehicles over 3.5 tonnes get no tag discount. If the vehicle is used for business, it must still have a tag and an agreement.",
    heavyHourRule: "Tariff group 2 gets no tag discount; the saving comes from the hour rule.",
  },
  passages: {
    heading: (n) => (n === 1 ? "Passage" : `Passages (${n})`),
    at: "approx.",
    rules: "Rules for this passage",
    other: (kr, withAgreement) =>
      withAgreement ? `${kr} without agreement` : `${kr} with agreement`,
    nextDay: "next day",
    arrive: (place, time) => `Arrive in ${place} at about ${time}`,
    missing: "Price missing",
  },
  sketch: "Sketch of the route with the toll stations. The list of passages says the same in text.",
  how: {
    summary: "How we calculated",
    assumption: "Assumption",
    general: "Applies to every calculation",
    withAgreement: "With tag and agreement",
    withoutAgreement: "Without agreement",
  },
  note: {
    badge: "Estimate",
    priceDate: (date) =>
      `Tariffs from NVDB, fetched ${date}. The invoice from the toll company or your issuer is what counts.`,
    routes:
      "The routes are example data from OpenStreetMap (ODbL), calculated once with OSRM. In production: self-hosted Valhalla in Norway.",
  },
  unsupported: {
    title: "We do not have this route in the prototype yet",
    text: (from, to) =>
      `The prototype only calculates example routes, and ${from} – ${to} is not one of them. The finished calculator handles every route.`,
    listHeading: (from) => `Routes from ${from} you can try:`,
    allHeading: "Routes you can try:",
  },
  incomplete:
    "Some toll stations have no tariff for your vehicle in NVDB. They are not included in the total.",
  chips: {
    RUSH_HOUR: () => "Rush hour",
    ZERO_EMISSION: (r) => `${fuelEn(String(r.params.fuel))} −${r.params.share} %`,
    ZERO_EMISSION_TARIFF: (r) => `${fuelEn(String(r.params.fuel))} tariff`,
    AGREEMENT_DISCOUNT: (r) => `${r.params.percent} % tag discount`,
    HOUR_RULE_FREE: () => "Hour rule: free",
    HOUR_RULE_DIFFERENCE: () => "Hour rule: difference",
    TARIFF_MISSING: () => "Price missing",
  },
  ruleSummary: {
    BASE_TARIFF:
      "The base tariff for each toll station comes from NVDB (the national road database).",
    RUSH_HOUR:
      "Rush hour: some toll stations charge more during weekday rush hours. The times are in NVDB.",
    ZERO_EMISSION:
      "Electric and hydrogen vehicles with a tag and agreement pay half price where NVDB has no zero-emission tariff (assumption; 50 % is the national upper limit).",
    ZERO_EMISSION_TARIFF:
      "Electric and hydrogen vehicles with a tag and agreement pay the zero-emission tariff from NVDB.",
    ZERO_EMISSION_NEEDS_AGREEMENT:
      "Without a tag and agreement, electric and hydrogen vehicles get no discount and pay the petrol/diesel price.",
    ZERO_EMISSION_HEAVY:
      "Heavy zero-emission vehicles: the discount is not included because NVDB does not carry it (assumption).",
    HYBRID_AS_FOSSIL: "Plug-in hybrids pay like petrol and diesel cars (assumption).",
    AGREEMENT_DISCOUNT: "Cars and vans with a tag and agreement get a 20 % discount.",
    NO_DISCOUNT_HEAVY: "Vehicles over 3.5 tonnes (tariff group 2) get no tag discount.",
    HOUR_RULE_FREE:
      "The hour rule: pass several toll stations in the same project within an hour and you only pay for one of them.",
    HOUR_RULE_DIFFERENCE:
      "The hour rule (dearest passage counts): within an hour you only pay the dearest passage, so later passages cost only the difference.",
    HOUR_RULE_NEEDS_AGREEMENT:
      "The hour rule only applies with a tag and agreement (assumption, as Fjellinjen and Ferde apply it).",
    TARIFF_MISSING:
      "Some passages have no tariff in NVDB for your vehicle. They are not included in the total.",
    ROUNDING: "Each passage is rounded to whole kroner. The invoice may differ by a few øre.",
  },
  general: [
    "Rush hour applies Monday to Friday. Public holidays are not taken into account.",
    "Passing times are estimated from the route's driving time, without queues or breaks.",
    "Monthly caps and other passage caps are not included.",
    "The tariffs come from NVDB and may differ from the toll companies' current prices.",
  ],
  dateLocale: "en-GB",
};

const STRINGS: Partial<Record<Locale, CalculatorStrings>> = { nb, en };

/** Strings for the locale, and the language they are in when it is not the page's own. */
export function calculatorStrings(locale: string): { s: CalculatorStrings; lang?: string } {
  const own = isLocale(locale) ? STRINGS[locale] : undefined;
  return own ? { s: own } : { s: nb, lang: "nb" };
}

/** Chip text for a rule in the page's language (the engine's bokmål chip otherwise). */
export function chipText(s: CalculatorStrings, r: AppliedRule): string | undefined {
  if (!r.chip) return undefined;
  return s.chips[r.code]?.(r) ?? r.chip;
}

export function kroner(s: CalculatorStrings, value: number): string {
  return `${formatKroner(value)} ${s.kr}`;
}

export function fuelLabel(s: CalculatorStrings, fuel: Fuel): string {
  return s.fuels.find((f) => f.value === fuel)?.label ?? fuel;
}
