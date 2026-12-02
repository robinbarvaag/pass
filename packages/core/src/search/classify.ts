import { MAX_QUERY_LENGTH, normalizeQuery } from "./normalize";

/** What made a query look like personal data. Never shown to the user, never logged. */
export type PersonalDataKind = "fodselsnummer" | "plate" | "email" | "number";

/**
 * The first rungs of the deterministic ladder (PLAN §6.7): personal data stops the search,
 * a postcode goes to the postcode flow, everything else is ranked as text.
 */
export type QueryClass =
  | { kind: "empty" }
  | { kind: "personal"; reason: PersonalDataKind }
  | { kind: "postcode"; postcode: string }
  | { kind: "text"; query: string };

// Digits split by single spaces, dots or dashes are read as one number («010190 12345»,
// «912 34 567»), the way people type fødselsnummer and phone numbers.
const joinDigitGroups = (raw: string) => raw.replace(/(?<=\d)[\s.-](?=\d)/g, "");

const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
// Eleven digits: fødselsnummer or D-nummer.
const FODSELSNUMMER = /(?<!\d)\d{11}(?!\d)/;
// Eight or more digits: phone, account, KID or invoice numbers. All tie the search to a person.
const LONG_NUMBER = /\d{8,}/;
// Norwegian registration number: two letters and four or five digits («AB 12345», «el-1234»).
const PLATE = /(?<![\p{L}\p{N}])[a-z]{2}[\s-]?\d{4,5}(?![\p{L}\p{N}])/iu;
const POSTCODE = /^(?:postnummer |postnr |postcode |post code |zip )?(\d{4})$/;

export function detectPersonalData(raw: string): PersonalDataKind | null {
  const text = raw.slice(0, MAX_QUERY_LENGTH);
  if (EMAIL.test(text)) return "email";
  const joined = joinDigitGroups(text);
  if (FODSELSNUMMER.test(joined)) return "fodselsnummer";
  if (PLATE.test(text)) return "plate";
  if (LONG_NUMBER.test(joined)) return "number";
  return null;
}

export function classifyQuery(raw: string | null | undefined): QueryClass {
  if (!raw?.trim()) return { kind: "empty" };
  const reason = detectPersonalData(raw);
  if (reason) return { kind: "personal", reason };
  const query = normalizeQuery(raw);
  if (!query) return { kind: "empty" };
  const postcode = POSTCODE.exec(query)?.[1];
  if (postcode) return { kind: "postcode", postcode };
  return { kind: "text", query };
}
