import type { Glossary, GlossaryTerm } from "./types";

// Static until glossaryTerm becomes a document type (PLAN §5.3). Case-sensitive: «Flyt» is the
// company, «flyt» is a word.
export const KEEP_TERMS: readonly string[] = [
  "AutoPASS Samvirke",
  "AutoPASS",
  "autopass.no",
  "Epass24",
  "Fjellinjen",
  "Vegfinans",
  "Ferde",
  "Vegamot",
  "Bompengeselskap Nord",
  "BPS Nord",
  "Flyt",
  "AutoSync",
  "SkyttelPASS",
  "Tolltickets",
  "ØresundPay",
  "BroBizz",
  "Ayvens Norge AS",
  "Ayvens",
  "Statens vegvesen",
  "Vegdirektoratet",
  "Altinn",
];

// Approved terms per language. Only English so far: es, de and pl need a subject expert
// before we lock terms (open question in docs/oversettelse/PLAN.md).
const TERMS: Record<string, readonly GlossaryTerm[]> = {
  en: [
    { source: "bompengeselskap", target: "toll company" },
    { source: "utsteder", target: "issuer", note: "AutoPASS tag issuer" },
    { source: "brikke", target: "tag", note: "toll tag / AutoPASS tag, never «chip»" },
    { source: "bomstasjon", target: "toll station" },
    { source: "fritak", target: "exemption" },
    { source: "rabatt", target: "discount" },
  ],
};

export function glossaryFor(target: string): Glossary {
  return { keep: KEEP_TERMS, terms: TERMS[target] ?? [] };
}
