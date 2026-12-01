// Wrap text that must survive translation unchanged in <kN> tags: glossary «keep» terms,
// URLs, e-mail addresses and phone numbers. One pass, so nothing gets wrapped twice.

const URL_RE = String.raw`https?:\/\/[^\s<>]+[^\s<>.,;:!?)]`;
const EMAIL_RE = String.raw`[\w.+-]+@[\w-]+(?:\.[\w-]+)+`;
// Norwegian numbers: "22 07 30 00", "+47 22073000", "815 44 040". At least six digits.
const PHONE_RE = String.raw`(?<![\p{L}\p{N}])\+?\d(?:[  ]?\d){5,}(?![\p{L}\p{N}])`;
const MARK_TAG_RE = String.raw`<\/?m\d+>`;

function escapeRegExp(term: string): string {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildPattern(keep: readonly string[]): RegExp {
  const terms = [...new Set(keep)]
    .filter((t) => t.trim())
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp);
  const termRe = terms.length
    ? String.raw`(?<![\p{L}\p{N}])(?:${terms.join("|")})(?![\p{L}\p{N}])`
    : null;
  const parts = [`(${MARK_TAG_RE})`, URL_RE, EMAIL_RE, PHONE_RE, termRe].filter(Boolean);
  return new RegExp(parts.join("|"), "gu");
}

/** Returns the text with protected spans wrapped, numbered from `start`. */
export function protect(text: string, keep: readonly string[], start = 0): string {
  let n = start;
  return text.replace(buildPattern(keep), (match, markTag: string | undefined) => {
    if (markTag) return match;
    const tagged = `<k${n}>${match}</k${n}>`;
    n += 1;
    return tagged;
  });
}
