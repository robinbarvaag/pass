import { Link } from "@digdir/designsystemet-react";
import type { ReactNode } from "react";
import type { AssistantSourceView } from "./types";

export type AnswerTextProps = {
  text: string;
  sources: AssistantSourceView[];
  /** The page language, so a cited nb fallback can be marked with hrefLang. */
  lang?: string;
  sourceLabel: (n: number, title: string) => string;
};

// A small, safe subset of markdown for model answers: paragraphs, lists, **bold**, links and
// [n] citations. It builds React elements only (no HTML strings), and a link must be site-relative
// or http(s); anything else is shown as text. The server has already removed contacts that no
// source vouches for.

const INLINE =
  /\*\*([^*\n]+)\*\*|\[([^\]\n]{1,200})\]\(([^)\s]{1,500})\)|\[(\d{1,2}(?:\s*[,–-]\s*\d{1,2})*)\]/g;

const isSafeHref = (href: string) => /^\/(?!\/)/.test(href) || /^https?:\/\//i.test(href);

type Piece =
  | { kind: "text"; text: string }
  | { kind: "strong"; text: string }
  | { kind: "link"; text: string; href: string }
  | { kind: "cite"; raw: string; numbers: number[] }
  | { kind: "br" };

function pieces(text: string): Piece[] {
  const out: Piece[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) out.push({ kind: "text", text: text.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ kind: "strong", text: m[1] });
    else if (m[2] !== undefined && m[3] !== undefined) {
      out.push(
        isSafeHref(m[3]) ? { kind: "link", text: m[2], href: m[3] } : { kind: "text", text: m[2] },
      );
    } else if (m[4] !== undefined) {
      out.push({ kind: "cite", raw: m[4], numbers: m[4].split(/\s*[,–-]\s*/).map(Number) });
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ kind: "text", text: text.slice(last) });
  return out;
}

function Inline({ items, props }: { items: Piece[]; props: AnswerTextProps }) {
  // Pieces never move once streamed, so their position is a stable key.
  const keyed = items.map((piece, position) => ({ piece, key: `p${position}` }));
  return keyed.map(({ piece, key }): ReactNode => {
    switch (piece.kind) {
      case "text":
        return piece.text;
      case "br":
        return <br key={key} />;
      case "strong":
        return <strong key={key}>{piece.text}</strong>;
      case "link":
        return (
          <Link
            key={key}
            href={piece.href}
            {...(piece.href.startsWith("/") ? {} : { rel: "noopener noreferrer" })}
          >
            {piece.text}
          </Link>
        );
      case "cite": {
        // Until the sources arrive (end of the stream) the numbers stay as typed, dimmed.
        if (!props.sources.length) {
          return (
            <span key={key} className="pass-answer__cite-pending">
              [{piece.raw}]
            </span>
          );
        }
        const cited = piece.numbers.flatMap((n) => props.sources.filter((s) => s.n === n));
        return (
          <span key={key} className="pass-answer__cites">
            {cited.map((s) => (
              <a
                key={s.n}
                className="pass-answer__cite"
                href={s.url}
                aria-label={props.sourceLabel(s.n, s.title)}
                {...(props.lang && s.lang !== props.lang ? { hrefLang: s.lang } : {})}
              >
                {s.n}
              </a>
            ))}
          </span>
        );
      }
      default:
        return null;
    }
  });
}

type Block =
  | { id: string; kind: "ul" | "ol"; items: { id: string; pieces: Piece[] }[] }
  | { id: string; kind: "p"; pieces: Piece[] };

const BULLET = /^[-*•]\s+/;
const NUMBERED = /^\d{1,2}[.)]\s+/;
const HEADING = /^#{1,6}\s+(.*?)\s*#*$/;

/** Text → blocks with ids from their position in the answer, which only ever grows. */
function parseBlocks(source: string): Block[] {
  const blocks = source
    .replace(/\r/g, "")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
  return blocks.map((block, position): Block => {
    const id = `b${position}`;
    const lines = block.split("\n").map((l) => l.trim());
    const list = (marker: RegExp, kind: "ul" | "ol"): Block => ({
      id,
      kind,
      items: lines.map((l, line) => ({
        id: `${id}-${line}`,
        pieces: pieces(l.replace(marker, "")),
      })),
    });
    if (lines.every((l) => BULLET.test(l))) return list(BULLET, "ul");
    if (lines.every((l) => NUMBERED.test(l))) return list(NUMBERED, "ol");
    // A markdown heading inside an answer reads as a bold lead-in, not a page heading.
    const joined = lines.flatMap((l, line): Piece[] => [
      ...(line > 0 ? [{ kind: "br" } as const] : []),
      ...pieces(l.replace(HEADING, "**$1**")),
    ]);
    return { id, kind: "p", pieces: joined };
  });
}

export function AnswerText(props: AnswerTextProps) {
  return (
    <div className="pass-answer">
      {parseBlocks(props.text).map((block) => {
        if (block.kind === "p") {
          return (
            <p key={block.id}>
              <Inline items={block.pieces} props={props} />
            </p>
          );
        }
        const List = block.kind;
        return (
          <List key={block.id}>
            {block.items.map((item) => (
              <li key={item.id}>
                <Inline items={item.pieces} props={props} />
              </li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
