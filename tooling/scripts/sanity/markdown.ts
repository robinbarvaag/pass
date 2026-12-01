// Converts the Markdown subset in content/autopass-no to Portable Text with deterministic _keys,
// so a rerun of the seed produces identical documents.
//
// Supported: paragraphs (blank line), hard breaks (single \n), "### " → h3, "- " bullets with
// 2-space nesting and indented continuation lines, **bold** and [label](href) inline.

export type MarkDef = { _key: string; _type: string; [field: string]: unknown };
export type Span = { _type: "span"; _key: string; text: string; marks: string[] };
export type Block = {
  _type: "block";
  _key: string;
  style: "normal" | "h2" | "h3";
  markDefs: MarkDef[];
  children: Span[];
  listItem?: "bullet";
  level?: number;
};

/** Turns an href into an annotation (without _key). Return null for a plain external link. */
export type ClassifyLink = (href: string) => { _type: string; [field: string]: unknown } | null;

type Segment = { text: string; strong: boolean; href?: string };

/** Splits inline Markdown into text segments with bold/link info. */
export function parseInline(input: string): Segment[] {
  const out: Segment[] = [];
  let strong = false;
  let buf = "";
  const flush = () => {
    if (buf) out.push({ text: buf, strong });
    buf = "";
  };
  let i = 0;
  while (i < input.length) {
    if (input.startsWith("**", i)) {
      flush();
      strong = !strong;
      i += 2;
      continue;
    }
    if (input[i] === "[") {
      const close = input.indexOf("](", i);
      const end = close === -1 ? -1 : input.indexOf(")", close + 2);
      if (close !== -1 && end !== -1 && !input.slice(i + 1, close).includes("\n")) {
        flush();
        out.push({ text: input.slice(i + 1, close), strong, href: input.slice(close + 2, end) });
        i = end + 1;
        continue;
      }
    }
    buf += input[i];
    i += 1;
  }
  flush();
  return out;
}

function block(
  key: string,
  text: string,
  style: Block["style"],
  classify: ClassifyLink,
  list?: { level: number },
): Block {
  const markDefs: MarkDef[] = [];
  const children: Span[] = parseInline(text).map((seg, n) => {
    const marks: string[] = [];
    if (seg.strong) marks.push("strong");
    if (seg.href) {
      const markKey = `${key}m${markDefs.length}`;
      const def = classify(seg.href) ?? { _type: "link", href: seg.href };
      markDefs.push({ ...def, _key: markKey });
      marks.push(markKey);
    }
    return { _type: "span", _key: `${key}c${n}`, text: seg.text, marks };
  });
  if (children.length === 0)
    children.push({ _type: "span", _key: `${key}c0`, text: "", marks: [] });
  return {
    _type: "block",
    _key: key,
    style,
    markDefs,
    children,
    ...(list ? { listItem: "bullet" as const, level: list.level } : {}),
  };
}

export type Section = { heading: string | null; body: string };

const LIST = /^( *)- (.*)$/;

/** One flat Portable Text body; each section heading becomes an h2. */
export function sectionsToBlocks(sections: Section[], classify: ClassifyLink): Block[] {
  const blocks: Block[] = [];
  sections.forEach((section, s) => {
    if (section.heading) blocks.push(block(`s${s}h`, section.heading.trim(), "h2", classify));

    type Pending = { text: string; style: Block["style"]; level?: number };
    const pending: Pending[] = [];
    let paragraph: string[] = [];
    const flushParagraph = () => {
      if (paragraph.length) pending.push({ text: paragraph.join("\n"), style: "normal" });
      paragraph = [];
    };

    for (const chunk of section.body.split(/\n{2,}/)) {
      let lastWasList = false;
      for (const line of chunk.split("\n")) {
        const list = LIST.exec(line);
        if (line.startsWith("### ")) {
          flushParagraph();
          pending.push({ text: line.slice(4).trim(), style: "h3" });
          lastWasList = false;
        } else if (list) {
          flushParagraph();
          const indent = list[1]?.length ?? 0;
          pending.push({ text: list[2] ?? "", style: "normal", level: 1 + Math.floor(indent / 2) });
          lastWasList = true;
        } else if (lastWasList && /^\s+\S/.test(line)) {
          const prev = pending.at(-1);
          if (prev) prev.text += `\n${line.trim()}`;
        } else if (line.trim()) {
          paragraph.push(line);
          lastWasList = false;
        }
      }
      flushParagraph();
    }

    pending.forEach((p, b) => {
      blocks.push(
        block(`s${s}b${b}`, p.text, p.style, classify, p.level ? { level: p.level } : undefined),
      );
    });
  });
  return blocks;
}

/** All hrefs in a Markdown string, in order (for link coverage checks). */
export function hrefsIn(markdown: string): string[] {
  return parseInline(markdown).flatMap((s) => (s.href ? [s.href] : []));
}
