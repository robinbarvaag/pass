import { BASE_LANGUAGE, isLocale, type Locale } from "@autopass/cms/languages";
import {
  type AppliedRule,
  type Fuel,
  formatKroner,
  fuelWord,
  GENERAL_ASSUMPTIONS,
  RULE_SUMMARY,
  type RuleCode,
} from "@autopass/toll-engine";
import type { TollCalculatorFormLabels, TollChoice } from "@autopass/ui";
import { plPlural } from "@/lib/plural";

// Strings for /bompengekalkulator in all five site languages. nb is the source; en, es, de and pl
// are AI translations, not yet reviewed (glossary: docs/oversettelse/ordliste.md). Rule texts
// come from the engine in bokmål; every other language translates them from the rule code and
// its parameters (chips on a passage, «Slik regnet vi» for the trip).

/** Rules that put a chip on a passage. Every language words each of them. */
export const CHIP_CODES = [
  "RUSH_HOUR",
  "ZERO_EMISSION",
  "ZERO_EMISSION_TARIFF",
  "AGREEMENT_DISCOUNT",
  "HOUR_RULE_FREE",
  "HOUR_RULE_DIFFERENCE",
  "TARIFF_MISSING",
] as const satisfies readonly RuleCode[];

type ChipCode = (typeof CHIP_CODES)[number];
type ChipTexts = Record<ChipCode, (r: AppliedRule) => string>;

/** A per-fuel word from a rule's params («el», «hydrogen», «hybrid»). */
const byFuel =
  (words: Record<"el" | "hydrogen" | "hybrid", string>) =>
  (r: AppliedRule): string => {
    const fuel = String(r.params.fuel);
    return fuel === "el" || fuel === "hydrogen" ? words[fuel] : words.hybrid;
  };

/** Same words as the engine's bokmål chips. */
const nbChips: ChipTexts = {
  RUSH_HOUR: () => "Rushtid",
  ZERO_EMISSION: (r) => `${fuelWord(String(r.params.fuel) as Fuel)} −${r.params.share} %`,
  ZERO_EMISSION_TARIFF: (r) => `${fuelWord(String(r.params.fuel) as Fuel)}-takst`,
  AGREEMENT_DISCOUNT: (r) => `${r.params.percent} % brikkerabatt`,
  HOUR_RULE_FREE: () => "Timesregel: gratis",
  HOUR_RULE_DIFFERENCE: () => "Timesregel: mellomlegg",
  TARIFF_MISSING: () => "Pris mangler",
};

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
  chips: nbChips,
  ruleSummary: RULE_SUMMARY as Record<RuleCode, string>,
  general: [...GENERAL_ASSUMPTIONS] as string[],
  dateLocale: "nb-NO",
};

export type CalculatorStrings = typeof nb;

const fuelEn = byFuel({ el: "Electric", hydrogen: "Hydrogen", hybrid: "Plug-in hybrid" });

const en: CalculatorStrings = {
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
  routeName: (from, to) => `${from} – ${to}`,
  withAgreement: "with tag and agreement",
  withoutAgreement: "without agreement",
  otherWith: (kr) => `With tag and agreement: ${kr}`,
  otherWithout: (kr) => `Without agreement: ${kr}`,
  kr: "kr",
  stations: (n) => (n === 1 ? "1 toll station" : `${n} toll stations`),
  km: (km) => `${km} km`,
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
    ZERO_EMISSION: (r) => `${fuelEn(r)} −${r.params.share} %`,
    ZERO_EMISSION_TARIFF: (r) => `${fuelEn(r)} tariff`,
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

const fuelEs = byFuel({
  el: "Coche eléctrico",
  hydrogen: "Coche de hidrógeno",
  hybrid: "Híbrido enchufable",
});
const tariffEs = byFuel({
  el: "Tarifa para eléctricos",
  hydrogen: "Tarifa para hidrógeno",
  hybrid: "Tarifa para híbridos enchufables",
});

const es: CalculatorStrings = {
  title: "Calculadora de peajes",
  metaDescription:
    "Vea aproximadamente cuánto cuesta un viaje en peajes, con y sin dispositivo y contrato. Prototipo con lugares de ejemplo.",
  eyebrow: "Estimación",
  intro:
    "Elija por dónde conduce, cuándo sale y qué vehículo lleva. Verá el precio con y sin dispositivo y contrato, y cada estación de peaje del trayecto.",
  prototype: "Prototipo con datos de ejemplo",
  form: {
    heading: "Su viaje",
    from: "Desde",
    to: "Hasta",
    placesNote:
      "El prototipo solo calcula con lugares de ejemplo. Elija de la lista. La ruta se calcula en nuestro servidor y no se envía a terceros.",
    choosePlace: "Elija un lugar",
    departure: "Salida",
    date: "Fecha",
    time: "Hora",
    vehicle: "Vehículo",
    fuel: "Combustible",
    agreement: "Tengo dispositivo y contrato",
    agreementDescription:
      "Mostramos ambos precios de todos modos. La elección solo decide cuál aparece primero.",
    submit: "Calcular peajes",
    errorSummary: "Antes de calcular el precio, corrija lo siguiente:",
  },
  vehicles: [
    { value: "personbil", label: "Turismo", description: "Grupo tarifario 1" },
    {
      value: "varebil",
      label: "Furgoneta de hasta 3,5 toneladas",
      description: "Grupo tarifario 1",
    },
    {
      value: "tung",
      label: "Camión o autobús de más de 3,5 toneladas",
      description: "Grupo tarifario 2. El peso figura en el permiso de circulación, campo F.2.",
    },
  ],
  fuels: [
    { value: "fossil", label: "Gasolina o diésel" },
    { value: "el", label: "Eléctrico" },
    { value: "hydrogen", label: "Hidrógeno" },
    { value: "hybrid", label: "Híbrido enchufable" },
  ],
  privacy:
    "No guardamos adónde va. Lo que elige solo se usa para calcular el precio y no se envía a nadie.",
  errors: {
    from: "Elija desde dónde sale.",
    to: "Elija adónde va.",
    same: "El origen y el destino son el mismo lugar. Elija otro destino.",
    date: "Escriba una fecha válida, por ejemplo 2026-12-03.",
    time: "Escriba una hora, por ejemplo 07:30.",
  },
  placeholder: {
    heading: "El precio aparecerá aquí",
    text: "Elija origen y destino y pulse «Calcular peajes». O pruebe uno de estos viajes:",
  },
  teaser: {
    eyebrow: "Calculadora de peajes",
    heading: "¿Cuánto cuesta el viaje?",
    text: "Elija desde dónde y hasta dónde conduce, y vea el precio con y sin dispositivo, estación por estación.",
    action: "Calcule su viaje",
    examples: "Pruebe, por ejemplo:",
  },
  arrow: "a",
  routeName: (from, to) => `${from} – ${to}`,
  withAgreement: "con dispositivo y contrato",
  withoutAgreement: "sin contrato",
  otherWith: (kr) => `Con dispositivo y contrato: ${kr}`,
  otherWithout: (kr) => `Sin contrato: ${kr}`,
  kr: "kr",
  stations: (n) => (n === 1 ? "1 estación de peaje" : `${n} estaciones de peaje`),
  km: (km) => `${km} km`,
  minutes: (min) =>
    min < 60 ? `aprox. ${min} min` : `aprox. ${Math.floor(min / 60)} h ${min % 60} min`,
  departs: (when) => `Salida ${when}`,
  noStations: {
    label: "No hay estaciones de peaje en este trayecto",
    eyebrow: "Conviene saber",
    fact: "Otra ruta puede costar",
    text: "La ruta que hemos calculado no pasa por estaciones de peaje que cobren en este sentido. Por otra carretera o en sentido contrario, puede pasar por estaciones de peaje.",
  },
  savings: {
    eyebrow: "Ahorre con contrato",
    fact: (kr) => `Ahorre ${kr} con contrato`,
    text: (withKr, withoutKr) =>
      `En este viaje paga ${withKr} con dispositivo y contrato, y ${withoutKr} sin ellos.`,
    action: "Consiga dispositivo y contrato",
    heavyFact: "Sin descuento para el grupo tarifario 2",
    heavyText:
      "Los vehículos de más de 3,5 toneladas no tienen descuento por dispositivo. Si el vehículo es de uso profesional, debe llevar igualmente dispositivo y contrato.",
    heavyHourRule:
      "El grupo tarifario 2 no tiene descuento por dispositivo; el ahorro viene de la regla de la hora.",
  },
  passages: {
    heading: (n) => (n === 1 ? "Paso" : `Pasos (${n})`),
    at: "aprox. a las",
    rules: "Normas de este paso",
    other: (kr, withAgreement) => (withAgreement ? `${kr} sin contrato` : `${kr} con contrato`),
    nextDay: "día siguiente",
    arrive: (place, time) => `Llegada a ${place} hacia las ${time}`,
    missing: "Falta el precio",
  },
  sketch:
    "Esquema de la ruta con las estaciones de peaje. La lista de pasos dice lo mismo en texto.",
  how: {
    summary: "Cómo lo hemos calculado",
    assumption: "Supuesto",
    general: "Se aplica a todos los cálculos",
    withAgreement: "Con dispositivo y contrato",
    withoutAgreement: "Sin contrato",
  },
  note: {
    badge: "Estimación",
    priceDate: (date) =>
      `Tarifas de NVDB (la base de datos de carreteras de Noruega), obtenidas el ${date}. Lo que cuenta es la factura de la empresa de peaje o de su proveedor.`,
    routes:
      "Las rutas son datos de ejemplo de OpenStreetMap (ODbL), calculados una vez con OSRM. En producción: Valhalla alojado en Noruega.",
  },
  unsupported: {
    title: "Este trayecto aún no está en el prototipo",
    text: (from, to) =>
      `El prototipo solo calcula rutas de ejemplo, y ${from} – ${to} no es una de ellas. La calculadora definitiva calculará todas las rutas.`,
    listHeading: (from) => `Rutas desde ${from} que puede probar:`,
    allHeading: "Rutas que puede probar:",
  },
  incomplete:
    "Algunas estaciones de peaje no tienen tarifa para su vehículo en NVDB. No se incluyen en el total.",
  chips: {
    RUSH_HOUR: () => "Hora punta",
    ZERO_EMISSION: (r) => `${fuelEs(r)} −${r.params.share} %`,
    ZERO_EMISSION_TARIFF: (r) => tariffEs(r),
    AGREEMENT_DISCOUNT: (r) => `${r.params.percent} % de descuento por dispositivo`,
    HOUR_RULE_FREE: () => "Regla de la hora: gratis",
    HOUR_RULE_DIFFERENCE: () => "Regla de la hora: diferencia",
    TARIFF_MISSING: () => "Falta el precio",
  },
  ruleSummary: {
    BASE_TARIFF:
      "La tarifa básica de cada estación de peaje procede de NVDB (la base de datos nacional de carreteras de Noruega).",
    RUSH_HOUR:
      "Hora punta: algunas estaciones de peaje cobran más en hora punta los días laborables. Los horarios figuran en NVDB.",
    ZERO_EMISSION:
      "Los coches eléctricos y de hidrógeno con dispositivo y contrato pagan media tarifa donde NVDB no tiene una tarifa propia de cero emisiones (supuesto; el 50 % es el límite máximo nacional).",
    ZERO_EMISSION_TARIFF:
      "Los coches eléctricos y de hidrógeno con dispositivo y contrato pagan la tarifa de cero emisiones de NVDB.",
    ZERO_EMISSION_NEEDS_AGREEMENT:
      "Sin dispositivo y contrato, los coches eléctricos y de hidrógeno no tienen descuento y pagan lo mismo que los de gasolina y diésel.",
    ZERO_EMISSION_HEAVY:
      "Vehículos pesados de cero emisiones: el descuento no se incluye porque NVDB no lo recoge (supuesto).",
    HYBRID_AS_FOSSIL:
      "Los híbridos enchufables pagan como los coches de gasolina y diésel (supuesto).",
    AGREEMENT_DISCOUNT:
      "Los turismos y las furgonetas con dispositivo y contrato tienen un 20 % de descuento.",
    NO_DISCOUNT_HEAVY:
      "Los vehículos de más de 3,5 toneladas (grupo tarifario 2) no tienen descuento por dispositivo.",
    HOUR_RULE_FREE:
      "La regla de la hora: si pasa por varias estaciones de peaje del mismo proyecto en menos de una hora, solo paga una de ellas.",
    HOUR_RULE_DIFFERENCE:
      "La regla de la hora (cuenta el paso más caro): en una hora solo paga el paso más caro, así que los pasos posteriores solo cuestan la diferencia.",
    HOUR_RULE_NEEDS_AGREEMENT:
      "La regla de la hora solo se aplica con dispositivo y contrato (supuesto, tal como la aplican Fjellinjen y Ferde).",
    TARIFF_MISSING:
      "Algunos pasos no tienen tarifa en NVDB para su vehículo. No se incluyen en el total.",
    ROUNDING:
      "Cada paso se redondea a coronas enteras. La factura puede diferir en unos céntimos (øre).",
  },
  general: [
    "La hora punta se aplica de lunes a viernes. No se tienen en cuenta los días festivos.",
    "Las horas de paso se estiman a partir del tiempo de conducción de la ruta, sin atascos ni pausas.",
    "No se incluyen los topes mensuales ni otros límites de pasos.",
    "Las tarifas proceden de NVDB y pueden diferir de los precios vigentes de las empresas de peaje.",
  ],
  dateLocale: "es-ES",
};

const fuelDe = byFuel({ el: "Elektroauto", hydrogen: "Wasserstoffauto", hybrid: "Plug-in-Hybrid" });

const de: CalculatorStrings = {
  title: "Mautrechner",
  metaDescription:
    "Sehen Sie ungefähr, was eine Fahrt an Maut kostet, mit und ohne Mautbox und Vertrag. Prototyp mit Beispielorten.",
  eyebrow: "Schätzung",
  intro:
    "Wählen Sie, wohin Sie fahren, wann Sie losfahren und womit. Sie sehen den Preis mit und ohne Mautbox und Vertrag und jede Mautstation auf dem Weg.",
  prototype: "Prototyp mit Beispieldaten",
  form: {
    heading: "Ihre Fahrt",
    from: "Von",
    to: "Nach",
    placesNote:
      "Der Prototyp rechnet nur mit Beispielorten. Wählen Sie aus der Liste. Die Route wird auf unserem Server berechnet und nicht weitergegeben.",
    choosePlace: "Ort wählen",
    departure: "Abfahrt",
    date: "Datum",
    time: "Uhrzeit",
    vehicle: "Fahrzeug",
    fuel: "Antrieb",
    agreement: "Ich habe Mautbox und Vertrag",
    agreementDescription:
      "Wir zeigen immer beide Preise. Die Auswahl bestimmt nur, welcher zuerst steht.",
    submit: "Maut berechnen",
    errorSummary: "Bevor wir den Preis berechnen können, korrigieren Sie bitte Folgendes:",
  },
  vehicles: [
    { value: "personbil", label: "Pkw", description: "Tarifgruppe 1" },
    { value: "varebil", label: "Lieferwagen bis 3,5 Tonnen", description: "Tarifgruppe 1" },
    {
      value: "tung",
      label: "Lkw oder Bus über 3,5 Tonnen",
      description: "Tarifgruppe 2. Das Gewicht steht im Fahrzeugschein, Feld F.2.",
    },
  ],
  fuels: [
    { value: "fossil", label: "Benzin oder Diesel" },
    { value: "el", label: "Elektro" },
    { value: "hydrogen", label: "Wasserstoff" },
    { value: "hybrid", label: "Plug-in-Hybrid" },
  ],
  privacy:
    "Wir speichern nicht, wohin Sie fahren. Ihre Auswahl wird nur für die Preisberechnung verwendet und an niemanden weitergegeben.",
  errors: {
    from: "Wählen Sie, von wo Sie losfahren.",
    to: "Wählen Sie, wohin Sie fahren.",
    same: "Start und Ziel sind derselbe Ort. Wählen Sie ein anderes Ziel.",
    date: "Geben Sie ein gültiges Datum ein, zum Beispiel 2026-12-03.",
    time: "Geben Sie eine Uhrzeit ein, zum Beispiel 07:30.",
  },
  placeholder: {
    heading: "Hier erscheint der Preis",
    text: "Wählen Sie Start und Ziel und klicken Sie auf „Maut berechnen“. Oder probieren Sie eine dieser Fahrten:",
  },
  teaser: {
    eyebrow: "Mautrechner",
    heading: "Was kostet die Fahrt?",
    text: "Wählen Sie Start und Ziel und sehen Sie den Preis mit und ohne Mautbox, Mautstation für Mautstation.",
    action: "Fahrt berechnen",
    examples: "Probieren Sie zum Beispiel:",
  },
  arrow: "nach",
  routeName: (from, to) => `${from} – ${to}`,
  withAgreement: "mit Mautbox und Vertrag",
  withoutAgreement: "ohne Vertrag",
  otherWith: (kr) => `Mit Mautbox und Vertrag: ${kr}`,
  otherWithout: (kr) => `Ohne Vertrag: ${kr}`,
  kr: "kr",
  stations: (n) => (n === 1 ? "1 Mautstation" : `${n} Mautstationen`),
  km: (km) => `${km} km`,
  minutes: (min) =>
    min < 60 ? `ca. ${min} Min.` : `ca. ${Math.floor(min / 60)} Std. ${min % 60} Min.`,
  departs: (when) => `Abfahrt ${when}`,
  noStations: {
    label: "Keine Mautstationen auf dieser Strecke",
    eyebrow: "Gut zu wissen",
    fact: "Ein anderer Weg kann kosten",
    text: "Die berechnete Route passiert in dieser Richtung keine gebührenpflichtige Mautstation. Auf einem anderen Weg oder in der Gegenrichtung können Sie Mautstationen passieren.",
  },
  savings: {
    eyebrow: "Mit Vertrag sparen",
    fact: (kr) => `Mit Vertrag ${kr} sparen`,
    text: (withKr, withoutKr) =>
      `Auf dieser Fahrt zahlen Sie ${withKr} mit Mautbox und Vertrag und ${withoutKr} ohne.`,
    action: "Mautbox und Vertrag besorgen",
    heavyFact: "Kein Rabatt für Tarifgruppe 2",
    heavyText:
      "Fahrzeuge über 3,5 Tonnen erhalten keinen Mautbox-Rabatt. Wird das Fahrzeug gewerblich genutzt, braucht es trotzdem Mautbox und Vertrag.",
    heavyHourRule:
      "Tarifgruppe 2 erhält keinen Mautbox-Rabatt; die Ersparnis kommt von der Stundenregel.",
  },
  passages: {
    heading: (n) => (n === 1 ? "Durchfahrt" : `Durchfahrten (${n})`),
    at: "ca.",
    rules: "Regeln für diese Durchfahrt",
    other: (kr, withAgreement) => (withAgreement ? `${kr} ohne Vertrag` : `${kr} mit Vertrag`),
    nextDay: "nächster Tag",
    arrive: (place, time) => `Ankunft in ${place} gegen ${time} Uhr`,
    missing: "Preis fehlt",
  },
  sketch:
    "Skizze der Route mit den Mautstationen. Die Liste der Durchfahrten sagt dasselbe als Text.",
  how: {
    summary: "So haben wir gerechnet",
    assumption: "Annahme",
    general: "Gilt für alle Berechnungen",
    withAgreement: "Mit Mautbox und Vertrag",
    withoutAgreement: "Ohne Vertrag",
  },
  note: {
    badge: "Schätzung",
    priceDate: (date) =>
      `Tarife aus der NVDB (norwegische Straßendatenbank), abgerufen am ${date}. Maßgeblich ist die Rechnung der Mautgesellschaft oder Ihres Anbieters.`,
    routes:
      "Die Routen sind Beispieldaten aus OpenStreetMap (ODbL), einmalig mit OSRM berechnet. Im Betrieb: selbst gehostetes Valhalla in Norwegen.",
  },
  unsupported: {
    title: "Diese Strecke gibt es im Prototyp noch nicht",
    text: (from, to) =>
      `Der Prototyp berechnet nur Beispielrouten, und ${from} – ${to} gehört nicht dazu. Der fertige Rechner berechnet alle Routen.`,
    listHeading: (from) => `Routen ab ${from}, die Sie ausprobieren können:`,
    allHeading: "Routen, die Sie ausprobieren können:",
  },
  incomplete:
    "Für einige Mautstationen hat die NVDB keinen Tarif für Ihr Fahrzeug. Sie sind in der Summe nicht enthalten.",
  chips: {
    RUSH_HOUR: () => "Stoßzeit",
    ZERO_EMISSION: (r) => `${fuelDe(r)} −${r.params.share} %`,
    ZERO_EMISSION_TARIFF: (r) => `${fuelDe(r)}-Tarif`,
    AGREEMENT_DISCOUNT: (r) => `${r.params.percent} % Mautbox-Rabatt`,
    HOUR_RULE_FREE: () => "Stundenregel: kostenlos",
    HOUR_RULE_DIFFERENCE: () => "Stundenregel: Differenz",
    TARIFF_MISSING: () => "Preis fehlt",
  },
  ruleSummary: {
    BASE_TARIFF:
      "Der Grundtarif jeder Mautstation stammt aus der NVDB (norwegische Straßendatenbank).",
    RUSH_HOUR:
      "Stoßzeit: Einige Mautstationen verlangen werktags zu den Stoßzeiten mehr. Die Zeiten stehen in der NVDB.",
    ZERO_EMISSION:
      "Elektro- und Wasserstoffautos mit Mautbox und Vertrag zahlen den halben Tarif, wo die NVDB keinen eigenen Tarif für emissionsfreie Fahrzeuge hat (Annahme; 50 % ist die landesweite Obergrenze).",
    ZERO_EMISSION_TARIFF:
      "Elektro- und Wasserstoffautos mit Mautbox und Vertrag zahlen den Tarif für emissionsfreie Fahrzeuge aus der NVDB.",
    ZERO_EMISSION_NEEDS_AGREEMENT:
      "Ohne Mautbox und Vertrag erhalten Elektro- und Wasserstoffautos keinen Rabatt und zahlen denselben Tarif wie Benzin- und Dieselautos.",
    ZERO_EMISSION_HEAVY:
      "Schwere emissionsfreie Fahrzeuge: Der Rabatt ist nicht enthalten, weil die NVDB ihn nicht führt (Annahme).",
    HYBRID_AS_FOSSIL: "Plug-in-Hybride zahlen wie Benzin- und Dieselautos (Annahme).",
    AGREEMENT_DISCOUNT: "Pkw und Lieferwagen mit Mautbox und Vertrag erhalten 20 % Rabatt.",
    NO_DISCOUNT_HEAVY: "Fahrzeuge über 3,5 Tonnen (Tarifgruppe 2) erhalten keinen Mautbox-Rabatt.",
    HOUR_RULE_FREE:
      "Die Stundenregel: Passieren Sie innerhalb einer Stunde mehrere Mautstationen desselben Projekts, zahlen Sie nur für eine davon.",
    HOUR_RULE_DIFFERENCE:
      "Die Stundenregel (die teuerste Durchfahrt zählt): Innerhalb einer Stunde zahlen Sie nur die teuerste Durchfahrt, spätere Durchfahrten kosten also nur die Differenz.",
    HOUR_RULE_NEEDS_AGREEMENT:
      "Die Stundenregel gilt nur mit Mautbox und Vertrag (Annahme, so wie Fjellinjen und Ferde sie anwenden).",
    TARIFF_MISSING:
      "Für einige Durchfahrten hat die NVDB keinen Tarif für Ihr Fahrzeug. Sie sind in der Summe nicht enthalten.",
    ROUNDING:
      "Jede Durchfahrt wird auf ganze Kronen gerundet. Die Rechnung kann um einige Øre abweichen.",
  },
  general: [
    "Die Stoßzeit gilt montags bis freitags. Feiertage sind nicht berücksichtigt.",
    "Die Durchfahrtszeiten sind aus der Fahrzeit der Route geschätzt, ohne Stau und Pausen.",
    "Monatliche Höchstbeträge und andere Obergrenzen für Durchfahrten sind nicht eingerechnet.",
    "Die Tarife stammen aus der NVDB und können von den aktuellen Preisen der Mautgesellschaften abweichen.",
  ],
  dateLocale: "de-DE",
};

const fuelPl = byFuel({
  el: "Samochód elektryczny",
  hydrogen: "Samochód wodorowy",
  hybrid: "Hybryda plug-in",
});
const tariffPl = byFuel({
  el: "Stawka dla samochodów elektrycznych",
  hydrogen: "Stawka dla samochodów wodorowych",
  hybrid: "Stawka dla hybryd plug-in",
});

const pl: CalculatorStrings = {
  title: "Kalkulator opłat drogowych",
  metaDescription:
    "Sprawdź, ile mniej więcej kosztują opłaty drogowe za przejazd, z transponderem i umową oraz bez nich. Prototyp z przykładowymi miejscami.",
  eyebrow: "Szacunek",
  intro:
    "Wybierz, skąd i dokąd jedziesz, kiedy wyruszasz i czym jedziesz. Zobaczysz cenę z transponderem i umową oraz bez nich, a także każdą bramkę na trasie.",
  prototype: "Prototyp z przykładowymi danymi",
  form: {
    heading: "Twój przejazd",
    from: "Skąd",
    to: "Dokąd",
    placesNote:
      "Prototyp liczy tylko dla przykładowych miejsc. Wybierz z listy. Trasa jest obliczana na naszym serwerze i nigdzie nie jest przekazywana.",
    choosePlace: "Wybierz miejsce",
    departure: "Wyjazd",
    date: "Data",
    time: "Godzina",
    vehicle: "Pojazd",
    fuel: "Napęd",
    agreement: "Mam transponder i umowę",
    agreementDescription:
      "I tak pokazujemy obie ceny. Wybór decyduje tylko o tym, która jest pierwsza.",
    submit: "Oblicz opłaty",
    errorSummary: "Zanim obliczymy cenę, popraw:",
  },
  vehicles: [
    { value: "personbil", label: "Samochód osobowy", description: "Grupa taryfowa 1" },
    { value: "varebil", label: "Samochód dostawczy do 3,5 tony", description: "Grupa taryfowa 1" },
    {
      value: "tung",
      label: "Ciężarówka lub autobus powyżej 3,5 tony",
      description: "Grupa taryfowa 2. Masa jest podana w dowodzie rejestracyjnym, pole F.2.",
    },
  ],
  fuels: [
    { value: "fossil", label: "Benzyna lub diesel" },
    { value: "el", label: "Elektryczny" },
    { value: "hydrogen", label: "Wodór" },
    { value: "hybrid", label: "Hybryda plug-in" },
  ],
  privacy:
    "Nie zapisujemy, dokąd jedziesz. Twój wybór służy tylko do obliczenia ceny i nie jest nikomu przekazywany.",
  errors: {
    from: "Wybierz, skąd jedziesz.",
    to: "Wybierz, dokąd jedziesz.",
    same: "Miejsce wyjazdu i cel to to samo miejsce. Wybierz inny cel.",
    date: "Wpisz poprawną datę, na przykład 2026-12-03.",
    time: "Wpisz godzinę, na przykład 07:30.",
  },
  placeholder: {
    heading: "Tu pojawi się cena",
    text: "Wybierz, skąd i dokąd jedziesz, i naciśnij „Oblicz opłaty”. Albo wypróbuj jeden z tych przejazdów:",
  },
  teaser: {
    eyebrow: "Kalkulator opłat drogowych",
    heading: "Ile kosztuje przejazd?",
    text: "Wybierz, skąd i dokąd jedziesz, i zobacz cenę z transponderem i bez niego, bramka po bramce.",
    action: "Oblicz przejazd",
    examples: "Wypróbuj na przykład:",
  },
  arrow: "do",
  routeName: (from, to) => `${from} – ${to}`,
  withAgreement: "z transponderem i umową",
  withoutAgreement: "bez umowy",
  otherWith: (kr) => `Z transponderem i umową: ${kr}`,
  otherWithout: (kr) => `Bez umowy: ${kr}`,
  kr: "kr",
  stations: (n) => plPlural(n, "bramka", "bramki", "bramek"),
  km: (km) => `${km} km`,
  minutes: (min) =>
    min < 60 ? `ok. ${min} min` : `ok. ${Math.floor(min / 60)} godz. ${min % 60} min`,
  departs: (when) => `Wyjazd ${when}`,
  noStations: {
    label: "Brak bramek na tym odcinku",
    eyebrow: "Dobrze wiedzieć",
    fact: "Inna droga może kosztować",
    text: "Obliczona trasa nie przejeżdża w tym kierunku przez żadne płatne bramki. Jadąc inną drogą lub w przeciwną stronę, możesz przejechać przez bramki.",
  },
  savings: {
    eyebrow: "Oszczędzaj z umową",
    fact: (kr) => `Zaoszczędź ${kr} z umową`,
    text: (withKr, withoutKr) =>
      `Za ten przejazd płacisz ${withKr} z transponderem i umową oraz ${withoutKr} bez nich.`,
    action: "Zdobądź transponder i umowę",
    heavyFact: "Brak zniżki dla grupy taryfowej 2",
    heavyText:
      "Pojazdy powyżej 3,5 tony nie mają zniżki za transponder. Jeśli pojazd jest używany w działalności gospodarczej, i tak musi mieć transponder i umowę.",
    heavyHourRule:
      "Grupa taryfowa 2 nie ma zniżki za transponder; oszczędność wynika z zasady jednej godziny.",
  },
  passages: {
    heading: (n) => (n === 1 ? "Przejazd" : `Przejazdy (${n})`),
    at: "ok. godz.",
    rules: "Zasady dla tego przejazdu",
    other: (kr, withAgreement) => (withAgreement ? `${kr} bez umowy` : `${kr} z umową`),
    nextDay: "następnego dnia",
    arrive: (place, time) => `Przyjazd: ${place}, ok. godz. ${time}`,
    missing: "Brak ceny",
  },
  sketch: "Szkic trasy z bramkami. Lista przejazdów zawiera to samo w formie tekstu.",
  how: {
    summary: "Jak to obliczyliśmy",
    assumption: "Założenie",
    general: "Dotyczy wszystkich obliczeń",
    withAgreement: "Z transponderem i umową",
    withoutAgreement: "Bez umowy",
  },
  note: {
    badge: "Szacunek",
    priceDate: (date) =>
      `Stawki z NVDB (norweskiej bazy danych o drogach), pobrane ${date}. Wiążąca jest faktura od operatora opłat drogowych lub Twojego dostawcy.`,
    routes:
      "Trasy to przykładowe dane z OpenStreetMap (ODbL), obliczone jednorazowo za pomocą OSRM. W wersji produkcyjnej: Valhalla na własnym serwerze w Norwegii.",
  },
  unsupported: {
    title: "Tego odcinka nie ma jeszcze w prototypie",
    text: (from, to) =>
      `Prototyp liczy tylko przykładowe trasy, a ${from} – ${to} do nich nie należy. Gotowy kalkulator obliczy każdą trasę.`,
    listHeading: (from) => `Trasy z miejsca ${from}, które możesz wypróbować:`,
    allHeading: "Trasy, które możesz wypróbować:",
  },
  incomplete:
    "Niektóre bramki nie mają w NVDB stawki dla Twojego pojazdu. Nie są wliczone do sumy.",
  chips: {
    RUSH_HOUR: () => "Godziny szczytu",
    ZERO_EMISSION: (r) => `${fuelPl(r)} −${r.params.share}%`,
    ZERO_EMISSION_TARIFF: (r) => tariffPl(r),
    AGREEMENT_DISCOUNT: (r) => `${r.params.percent}% zniżki za transponder`,
    HOUR_RULE_FREE: () => "Zasada jednej godziny: za darmo",
    HOUR_RULE_DIFFERENCE: () => "Zasada jednej godziny: różnica",
    TARIFF_MISSING: () => "Brak ceny",
  },
  ruleSummary: {
    BASE_TARIFF:
      "Stawka podstawowa każdej bramki pochodzi z NVDB (norweskiej krajowej bazy danych o drogach).",
    RUSH_HOUR:
      "Godziny szczytu: niektóre bramki pobierają wyższe opłaty w godzinach szczytu w dni robocze. Godziny są podane w NVDB.",
    ZERO_EMISSION:
      "Samochody elektryczne i wodorowe z transponderem i umową płacą połowę stawki tam, gdzie NVDB nie ma osobnej stawki dla pojazdów zeroemisyjnych (założenie; 50% to krajowy górny limit).",
    ZERO_EMISSION_TARIFF:
      "Samochody elektryczne i wodorowe z transponderem i umową płacą stawkę dla pojazdów zeroemisyjnych z NVDB.",
    ZERO_EMISSION_NEEDS_AGREEMENT:
      "Bez transpondera i umowy samochody elektryczne i wodorowe nie mają zniżki i płacą tyle samo co samochody z silnikiem benzynowym lub diesla.",
    ZERO_EMISSION_HEAVY:
      "Ciężkie pojazdy zeroemisyjne: zniżka nie jest uwzględniona, bo NVDB jej nie zawiera (założenie).",
    HYBRID_AS_FOSSIL:
      "Hybrydy plug-in płacą tak jak samochody z silnikiem benzynowym lub diesla (założenie).",
    AGREEMENT_DISCOUNT: "Samochody osobowe i dostawcze z transponderem i umową mają 20% zniżki.",
    NO_DISCOUNT_HEAVY:
      "Pojazdy powyżej 3,5 tony (grupa taryfowa 2) nie mają zniżki za transponder.",
    HOUR_RULE_FREE:
      "Zasada jednej godziny: jeśli w ciągu godziny przejedziesz przez kilka bramek tego samego projektu, zapłacisz tylko za jedną z nich.",
    HOUR_RULE_DIFFERENCE:
      "Zasada jednej godziny (liczy się najdroższy przejazd): w ciągu godziny płacisz tylko za najdroższy przejazd, więc kolejne przejazdy kosztują tylko różnicę.",
    HOUR_RULE_NEEDS_AGREEMENT:
      "Zasada jednej godziny obowiązuje tylko z transponderem i umową (założenie, tak jak stosują ją Fjellinjen i Ferde).",
    TARIFF_MISSING:
      "Niektóre przejazdy nie mają w NVDB stawki dla Twojego pojazdu. Nie są wliczone do sumy.",
    ROUNDING:
      "Każdy przejazd jest zaokrąglany do pełnych koron. Faktura może się różnić o kilka øre.",
  },
  general: [
    "Godziny szczytu obowiązują od poniedziałku do piątku. Święta nie są uwzględnione.",
    "Godziny przejazdów są szacowane na podstawie czasu jazdy na trasie, bez korków i przerw.",
    "Miesięczne limity i inne limity przejazdów nie są uwzględnione.",
    "Stawki pochodzą z NVDB i mogą się różnić od aktualnych cen operatorów opłat drogowych.",
  ],
  dateLocale: "pl-PL",
};

/** Every locale has its own calculator strings: TypeScript requires all five and every key. */
export const CALCULATOR_STRINGS: Record<Locale, CalculatorStrings> = { nb, en, es, de, pl };

/** Strings for the locale (nb for a non-locale, marked with `lang`). */
export function calculatorStrings(locale: string): { s: CalculatorStrings; lang?: string } {
  return isLocale(locale)
    ? { s: CALCULATOR_STRINGS[locale] }
    : { s: CALCULATOR_STRINGS[BASE_LANGUAGE], lang: BASE_LANGUAGE };
}

/** Chip text for a rule in the page's language (the engine's own chip for an unknown code). */
export function chipText(s: CalculatorStrings, r: AppliedRule): string | undefined {
  if (!r.chip) return undefined;
  const chips: Partial<Record<RuleCode, (r: AppliedRule) => string>> = s.chips;
  return chips[r.code]?.(r) ?? r.chip;
}

export function kroner(s: CalculatorStrings, value: number): string {
  return `${formatKroner(value)} ${s.kr}`;
}

export function fuelLabel(s: CalculatorStrings, fuel: Fuel): string {
  return s.fuels.find((f) => f.value === fuel)?.label ?? fuel;
}
