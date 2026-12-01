const SPECIAL: Record<string, string> = {
  æ: "ae",
  ø: "o",
  å: "a",
  ß: "ss",
  ł: "l",
  đ: "d",
  þ: "th",
};

/** «Fritak for bompenger» / «Exención de peaje» → «exencion-de-peaje». Matches SLUG_PATTERN. */
export function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[æøåßłđþ]/g, (c) => SPECIAL[c] ?? c)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96)
    .replace(/-+$/, "");
}
