// Masking of personal data (PLAN §6.7 step 0 and §6.9 «Data»). Runs twice: in the browser before
// a message is sent, and again on the server before anything reaches the model or a log. No
// dependencies, so the client bundle can import it as @autopass/assistant/mask.

export type MaskKind = "fodselsnummer" | "email" | "phone" | "plate" | "number";

export type MaskResult = {
  text: string;
  /** How many values were replaced. Never the values themselves. */
  count: number;
  kinds: MaskKind[];
};

/** The placeholder the user and the model see instead of the value. */
export const MASK_LABELS: Record<string, Record<MaskKind, string>> = {
  nb: {
    fodselsnummer: "[fødselsnummer]",
    email: "[e-post]",
    phone: "[telefonnummer]",
    plate: "[registreringsnummer]",
    number: "[nummer]",
  },
  en: {
    fodselsnummer: "[national ID number]",
    email: "[email]",
    phone: "[phone number]",
    plate: "[registration number]",
    number: "[number]",
  },
  es: {
    fodselsnummer: "[número de identidad]",
    email: "[correo electrónico]",
    phone: "[número de teléfono]",
    plate: "[matrícula]",
    number: "[número]",
  },
  de: {
    fodselsnummer: "[Personennummer]",
    email: "[E-Mail]",
    phone: "[Telefonnummer]",
    plate: "[Kennzeichen]",
    number: "[Nummer]",
  },
  pl: {
    fodselsnummer: "[numer identyfikacyjny]",
    email: "[e-mail]",
    phone: "[numer telefonu]",
    plate: "[numer rejestracyjny]",
    number: "[numer]",
  },
};

// Order matters: the longest and most specific patterns run first, so an 11-digit fødselsnummer
// is not read as a phone number plus three digits.
const PATTERNS: { kind: MaskKind; re: RegExp }[] = [
  { kind: "email", re: /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu },
  // Eleven digits, also «010190 12345», «010190-12345» or with dots (account numbers too).
  { kind: "fodselsnummer", re: /(?<![\p{N}])\d{6}[\s.-]?\d{5}(?![\p{N}])/gu },
  { kind: "fodselsnummer", re: /(?<![\p{N}])(?:\d[ .]?){10}\d(?![\p{N}])/gu },
  // Phone: eight digits, optionally grouped by spaces («912 34 567», «22 07 30 00»), with or
  // without a country code. Only spaces separate the groups, so a date like 02.12.2026 is kept.
  { kind: "phone", re: /(?<![\p{N}+])(?:(?:\+|00)\d{2} ?)?(?:\d ?){7}\d(?![\p{N}])/gu },
  // Registration number: two letters and four or five digits. Joined («el12345») in any case;
  // with a space or dash only in capitals or with five digits, so «er 2026» stays text.
  {
    kind: "plate",
    re: /(?<![\p{L}\p{N}])(?:\p{L}{2}\d{4,5}|\p{Lu}{2}[ -]\d{4,5}|\p{L}{2}[ -]\d{5})(?![\p{L}\p{N}])/gu,
  },
  // Any other long number (KID, invoice or case number) ties the text to one person.
  { kind: "number", re: /(?<![\p{N}])\d{9,}(?![\p{N}])/gu },
];

export function maskPersonalData(input: string, locale = "nb"): MaskResult {
  const labels = MASK_LABELS[locale] ?? (MASK_LABELS.nb as Record<MaskKind, string>);
  let text = input;
  let count = 0;
  const kinds = new Set<MaskKind>();
  for (const { kind, re } of PATTERNS) {
    text = text.replace(re, () => {
      count++;
      kinds.add(kind);
      return labels[kind];
    });
  }
  return { text, count, kinds: [...kinds] };
}
