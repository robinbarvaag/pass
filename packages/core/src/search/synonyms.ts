/**
 * Words people use for the same thing. Every word in a group finds the others. Written in
 * normalized form (lowercase, no punctuation). Editors add more per task in Sanity
 * (task.synonyms); this list covers the everyday words and the five site languages, so an
 * English query also finds a bokmål page that has not been translated yet.
 */
export const SEARCH_SYNONYMS: readonly (readonly string[])[] = [
  ["faktura", "regning", "giro", "bompengeregning", "invoice", "bill", "rechnung", "factura"],
  ["leiebil", "utleiebil", "leigebil", "leie", "rental", "hire", "mietwagen", "alquiler"],
  ["kjøretøy", "køyretøy", "vehicle", "fahrzeug", "vehículo", "pojazd"],
  ["bot", "gebyr", "tilleggsavgift", "fine", "penalty", "fee", "gebühr", "multa", "kara"],
  ["purring", "påminnelse", "inkasso", "reminder", "mahnung"],
  [
    "skilt",
    "bilskilt",
    "registreringsnummer",
    "kjennemerke",
    "regnr",
    "plate",
    "licence",
    "license",
    "kennzeichen",
    "matrícula",
    "tablica",
  ],
  ["brikke", "bombrikke", "autopassbrikke", "tag", "transponder"],
  ["avtale", "agreement", "kontrakt", "contract", "vertrag", "contrato", "umowa"],
  ["fritak", "unntak", "fritatt", "exemption", "exempt", "befreiung", "exención", "zwolnienie"],
  ["klage", "klag", "bestride", "complaint", "appeal", "beschwerde", "reclamación", "reklamacja"],
  ["refusjon", "tilbakebetaling", "refund", "rückerstattung", "reembolso", "zwrot"],
  ["utenlandsk", "utlandet", "foreign", "abroad", "ausländisch", "extranjero", "zagraniczny"],
  ["eierskifte", "solgt", "kjøpt", "selge", "kjøpe", "sold", "bought", "ownership"],
  ["bompengeselskap", "bompengeselskapet", "bps", "company"],
  ["kontakt", "kontakte", "ringe", "telefon", "kundeservice", "contact", "phone"],
  ["svindel", "svindelforsøk", "phishing", "fraud", "scam", "betrug", "estafa", "oszustwo"],
  ["betale", "betaling", "betalt", "pay", "payment", "zahlung", "pago", "płatność"],
  ["pris", "priser", "takst", "takster", "price", "prices", "rates", "preis", "precio", "cena"],
  ["rabatt", "discount", "rabat", "descuento"],
  ["elbil", "elbiler", "nullutslipp", "electric", "elektroauto"],
  ["tung", "tunge", "lastebil", "heavy", "truck", "lkw"],
  ["forflytningshemmet", "forflytningshemmede", "hc", "rullestol", "disabled", "disability"],
];

export type SynonymIndex = ReadonlyMap<string, readonly string[]>;

/** word → the other words in its groups. */
export function buildSynonymIndex(groups: readonly (readonly string[])[]): SynonymIndex {
  const index = new Map<string, Set<string>>();
  for (const group of groups) {
    for (const word of group) {
      const others = index.get(word) ?? new Set<string>();
      for (const other of group) if (other !== word) others.add(other);
      index.set(word, others);
    }
  }
  return new Map([...index].map(([word, others]) => [word, [...others]]));
}

export const DEFAULT_SYNONYM_INDEX: SynonymIndex = buildSynonymIndex(SEARCH_SYNONYMS);
