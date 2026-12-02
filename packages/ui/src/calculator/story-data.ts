import type { CalculationGroup } from "./how-we-calculated";
import type { SketchPoint } from "./route-sketch";
import type { TollPlaceOption } from "./toll-calculator-form";
import type { TollPassageView } from "./toll-passages";

// Mock data for stories and tests: Bergen lufthavn Flesland → Bergen sentrum on a Tuesday at
// 07:30, as the toll-engine prices it from the NVDB fixture (rounded geometry).

export const storyPlaces: TollPlaceOption[] = [
  { value: "oslo-sentrum", label: "Oslo sentrum", group: "Oslo" },
  { value: "oslo-lufthavn", label: "Oslo lufthavn Gardermoen", group: "Akershus" },
  { value: "bergen-sentrum", label: "Bergen sentrum", group: "Vestland" },
  { value: "bergen-lufthavn", label: "Bergen lufthavn Flesland", group: "Vestland" },
  { value: "trondheim-sentrum", label: "Trondheim sentrum", group: "Trøndelag" },
];

export const storyRoute: SketchPoint[] = [
  [5.2266, 60.2917],
  [5.2381, 60.2923],
  [5.264, 60.2887],
  [5.2866, 60.2907],
  [5.294, 60.2904],
  [5.3084, 60.2927],
  [5.3269, 60.3018],
  [5.3282, 60.3069],
  [5.3328, 60.3131],
  [5.3339, 60.3207],
  [5.3379, 60.3283],
  [5.3371, 60.3386],
  [5.3392, 60.3433],
  [5.3371, 60.3485],
  [5.3435, 60.3623],
  [5.3401, 60.3747],
  [5.3352, 60.3802],
  [5.3361, 60.3846],
  [5.3309, 60.3894],
  [5.3299, 60.3888],
  [5.3243, 60.3901],
  [5.3265, 60.3922],
  [5.3247, 60.3919],
];

export const storyStops: SketchPoint[] = [
  [5.2954, 60.2906],
  [5.3312, 60.3108],
  [5.3381, 60.3524],
  [5.3357, 60.3792],
];

export const storyPassages: TollPassageView[] = [
  {
    id: "nvdb-flyplassvegen",
    name: "Flyplassvegen",
    time: "07:35",
    operator: "Ferde · Bomringen Bergen",
    price: "30 kr",
    otherPrice: "38 kr uten avtale",
    chips: [{ label: "20 % brikkerabatt", tone: "saving" }],
  },
  {
    id: "nvdb-riebers",
    name: "Rv580 Fritz-C-Riebers veg, mot nord",
    time: "07:39",
    operator: "Ferde · Bomringen Bergen",
    price: "0 kr",
    otherPrice: "38 kr uten avtale",
    chips: [
      { label: "20 % brikkerabatt", tone: "saving" },
      { label: "Timesregel: gratis", tone: "free" },
    ],
  },
  {
    id: "nvdb-fjosanger",
    name: "Fjøsangerveien",
    time: "07:45",
    operator: "Ferde · Bomringen Bergen",
    price: "0 kr",
    otherPrice: "70 kr uten avtale",
    chips: [
      { label: "Rushtid", tone: "rush" },
      { label: "20 % brikkerabatt", tone: "saving" },
      { label: "Timesregel: gratis", tone: "free" },
    ],
  },
  {
    id: "nvdb-nyebroen",
    name: "Nyebroen",
    time: "07:49",
    operator: "Ferde · Bomringen Bergen",
    price: "0 kr",
    otherPrice: "70 kr uten avtale",
    chips: [
      { label: "Rushtid", tone: "rush" },
      { label: "20 % brikkerabatt", tone: "saving" },
      { label: "Timesregel: gratis", tone: "free" },
    ],
  },
];

export const storyRules: CalculationGroup[] = [
  {
    heading: "Med brikke og avtale",
    rules: [
      {
        id: "BASE_TARIFF",
        text: "Grunntaksten for hver bomstasjon er hentet fra NVDB (Nasjonal vegdatabank).",
      },
      {
        id: "RUSH_HOUR",
        text: "Rushtid: noen bomstasjoner har høyere takst i rushtiden på hverdager. Tidspunktene står i NVDB.",
      },
      {
        id: "AGREEMENT_DISCOUNT",
        text: "Personbiler og varebiler med brikke og avtale får 20 % rabatt.",
      },
      {
        id: "HOUR_RULE_FREE",
        text: "Timesregelen: passerer du flere bomstasjoner i samme prosjekt innen en time, betaler du bare for én av dem.",
      },
      {
        id: "ROUNDING",
        text: "Hver passering er rundet til hele kroner. Fakturaen kan avvike med noen øre.",
      },
    ],
  },
  {
    heading: "Uten avtale",
    rules: [
      {
        id: "BASE_TARIFF",
        text: "Grunntaksten for hver bomstasjon er hentet fra NVDB (Nasjonal vegdatabank).",
      },
      {
        id: "HOUR_RULE_NEEDS_AGREEMENT",
        text: "Timesregelen gjelder bare med brikke og avtale (antakelse, slik Fjellinjen og Ferde praktiserer den).",
        assumption: true,
      },
    ],
  },
];

export const storyGeneral = [
  "Rushtid gjelder mandag til fredag. Helligdager er ikke tatt med.",
  "Passeringstidene er beregnet ut fra kjøretiden for ruten, uten kø og pauser.",
  "Månedstak og andre passeringstak er ikke regnet med.",
];

export const NLOD_LINE =
  "Inneholder data under norsk lisens for offentlige data (NLOD) gjort tilgjengelig av Statens vegvesen";
