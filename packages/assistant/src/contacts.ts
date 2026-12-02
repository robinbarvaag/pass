// «Assistenten kan ikke finne på kontakter» (PLAN §6.9). Every phone number, e-mail address and
// URL in an answer must come from a source we sent the model or from a tool result. Anything else
// is replaced before it reaches the browser. Enforced in code, not only asked for in the prompt.

const EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu;
// Norwegian phone formats («22 07 30 00», «815 44 300», «91234567», «+47 …») and international
// numbers with a country code. Amounts such as «21 000 000» do not match these groupings.
const PHONE =
  /(?<![\p{N}])(?:(?:\+|00)47 ?)?(?:\d{8}|\d{2} \d{2} \d{2} \d{2}|\d{3} \d{2} \d{3}|\d{3} \d{3} \d{2}|\d{4} \d{4}|\d{3} \d{5})(?![\p{N}])|\+(?!47)\d{1,3}(?: ?\d){6,12}(?![\p{N}])/gu;
const URL_ABSOLUTE = /\bhttps?:\/\/[^\s)<>\]"']+/giu;
const URL_BARE =
  /(?<![\p{L}\p{N}@./-])(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:no|com|net|org|eu|dk|se|fi|de|pl|es|io)(?:\/[^\s)<>\]"']*)?(?![\p{L}\p{N}@-])/giu;
// A markdown link; the target can be absolute or site-relative.
const MD_LINK = /\[([^\]\n]{1,200})\]\(([^)\s]{1,500})\)/g;

const TRAILING = /[.,;:!?»”"')]+$/;

const digitsOf = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("0047") && d.length === 12) return d.slice(4);
  if (d.startsWith("47") && d.length === 10 && phone.trim().startsWith("+")) return d.slice(2);
  return d;
};

type ParsedUrl = { host: string; path: string } | null;

function parseUrl(raw: string): ParsedUrl {
  const value = raw.replace(TRAILING, "");
  if (value.startsWith("/") && !value.startsWith("//")) {
    const path = value.split(/[?#]/)[0] ?? "/";
    return { host: "", path: path.replace(/\/+$/, "") || "/" };
  }
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    return { host, path: url.pathname.replace(/\/+$/, "") || "/" };
  } catch {
    return null;
  }
}

export class ContactAllowList {
  readonly #phones = new Set<string>();
  readonly #emails = new Set<string>();
  /** host + path, e.g. «ferde.no/kontakt»; site paths have an empty host. */
  readonly #urls = new Set<string>();
  readonly #hosts = new Set<string>();

  /** Allow every contact written in this text (a source or a tool result). */
  addText(text: string | undefined | null): this {
    if (!text) return this;
    for (const m of text.matchAll(EMAIL)) this.#emails.add(m[0].toLowerCase());
    for (const m of text.matchAll(PHONE)) this.#phones.add(digitsOf(m[0]));
    for (const m of text.matchAll(URL_ABSOLUTE)) this.addUrl(m[0]);
    for (const m of text.matchAll(URL_BARE)) this.addUrl(m[0]);
    for (const m of text.matchAll(MD_LINK)) if (m[2]) this.addUrl(m[2]);
    return this;
  }

  addUrl(raw: string | undefined | null): this {
    const url = raw ? parseUrl(raw) : null;
    if (!url) return this;
    this.#urls.add(`${url.host}${url.path}`);
    if (url.host) this.#hosts.add(url.host);
    return this;
  }

  addPhone(phone: string | undefined | null): this {
    if (phone) this.#phones.add(digitsOf(phone));
    return this;
  }

  addEmail(email: string | undefined | null): this {
    if (email) this.#emails.add(email.toLowerCase().trim());
    return this;
  }

  hasPhone(phone: string): boolean {
    return this.#phones.has(digitsOf(phone));
  }

  hasEmail(email: string): boolean {
    return this.#emails.has(email.toLowerCase().replace(TRAILING, ""));
  }

  /** The exact page, or the front page of a site we already link to. Invented deep links fail. */
  hasUrl(raw: string): boolean {
    const url = parseUrl(raw);
    if (!url) return false;
    if (this.#urls.has(`${url.host}${url.path}`)) return true;
    return url.host !== "" && url.path === "/" && this.#hosts.has(url.host);
  }
}

export type SanitizeResult = { text: string; removed: number };

/**
 * Replaces every contact the allow-list does not know with `replacement`. A markdown link to an
 * unknown URL keeps its text and loses the link.
 */
export function sanitizeContacts(
  text: string,
  allow: ContactAllowList,
  replacement: string,
): SanitizeResult {
  let removed = 0;
  // Links first, so the URL inside is judged once, as a link.
  const placeholders: string[] = [];
  let out = text.replace(MD_LINK, (whole, label: string, target: string) => {
    if (allow.hasUrl(target)) {
      placeholders.push(whole);
      return `\u0000${placeholders.length - 1}\u0000`;
    }
    removed++;
    return label;
  });
  const keepOrReplace = (match: string, ok: boolean) => {
    if (ok) return match;
    removed++;
    const trailing = TRAILING.exec(match)?.[0] ?? "";
    return replacement + trailing;
  };
  out = out.replace(EMAIL, (m) => keepOrReplace(m, allow.hasEmail(m)));
  out = out.replace(URL_ABSOLUTE, (m) => keepOrReplace(m, allow.hasUrl(m)));
  out = out.replace(URL_BARE, (m) => keepOrReplace(m, allow.hasUrl(m)));
  out = out.replace(PHONE, (m) => keepOrReplace(m, allow.hasPhone(m)));
  // biome-ignore lint/suspicious/noControlCharactersInRegex: private placeholder for kept links
  out = out.replace(/\u0000(\d+)\u0000/g, (_, i: string) => placeholders[Number(i)] ?? "");
  return { text: out, removed };
}

// Where a streamed answer may be cut without splitting a contact: after a sentence or a line.
const SAFE_CUT = /[.!?:]\s|\n/g;
const RISKY_TAIL = /[\d@]|https?:|www\.|\]\(|\.[a-z]{2,3}\b/i;
const SOFT_LIMIT = 400;
const HARD_LIMIT = 2000;

/**
 * Sanitises a streamed answer. Text is held back until a sentence or line ends, so a phone number
 * or URL is never split across two checks, then released sanitised. Call end() for the rest.
 */
export class StreamingSanitizer {
  #buffer = "";
  removed = 0;

  constructor(
    private readonly allow: ContactAllowList,
    private readonly replacement: string,
  ) {}

  push(delta: string): string {
    this.#buffer += delta;
    let cut = -1;
    for (const m of this.#buffer.matchAll(SAFE_CUT)) cut = m.index + m[0].length;
    if (cut < 0 && this.#buffer.length > SOFT_LIMIT) {
      // A long sentence: cut at the last space whose tail cannot be part of a contact.
      for (let i = this.#buffer.lastIndexOf(" "); i > 0; i = this.#buffer.lastIndexOf(" ", i - 1)) {
        if (!RISKY_TAIL.test(this.#buffer.slice(i))) {
          cut = i + 1;
          break;
        }
      }
      if (cut < 0 && this.#buffer.length > HARD_LIMIT) cut = this.#buffer.length;
    }
    if (cut <= 0) return "";
    return this.#release(cut);
  }

  end(): string {
    return this.#release(this.#buffer.length);
  }

  #release(cut: number): string {
    const chunk = this.#buffer.slice(0, cut);
    this.#buffer = this.#buffer.slice(cut);
    const { text, removed } = sanitizeContacts(chunk, this.allow, this.replacement);
    this.removed += removed;
    return text;
  }
}
