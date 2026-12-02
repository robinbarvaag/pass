// Eval for the assistant (PLAN §6.9 «Kvalitet»). Runs eval/questions.json against the real route
// handler (POST /api/assistant on a running site, default http://localhost:3000), so retrieval,
// masking, tools, the contact allow-list and the model are all in the loop. It costs a little on
// the model key the server uses. Prints a summary; stores nothing.
//
//   bun run --cwd packages/assistant eval            # all cases
//   ASSISTANT_EVAL_URL=http://localhost:3100 bun run --cwd packages/assistant eval nb-ferde
//
// Checks are simple on purpose: cites a source, the card kind (and company), no invented contacts
// (the server removed none), personal data masked, words a refusal or a scope answer must contain.
import { readFile } from "node:fs/promises";
import { type AssistantCard, type AssistantEvent, readEvents } from "../src/protocol";

type Expect = {
  cites?: boolean;
  card?: AssistantCard["kind"];
  cardName?: string;
  noCard?: boolean;
  noCardKind?: AssistantCard["kind"];
  maskedAtLeast?: number;
  mentionsAny?: string[];
};
type Case = {
  id: string;
  locale: string;
  kind?: string;
  turns: { q: string; expect: Expect }[];
};
type TurnResult = {
  answer: string;
  cards: AssistantCard[];
  cited: number;
  masked: number;
  removed: number;
  error?: string;
  ms: number;
};

const BASE = process.env.ASSISTANT_EVAL_URL ?? "http://localhost:3000";
const filter = process.argv[2];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function ask(
  locale: string,
  messages: { role: "user" | "assistant"; content: string }[],
): Promise<TurnResult> {
  const started = Date.now();
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(`${BASE}/api/assistant`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: BASE },
      body: JSON.stringify({ locale, messages }),
    });
    if (response.status === 429 && attempt < 5) {
      const wait = Number(response.headers.get("retry-after") ?? 15);
      process.stdout.write(` (rate limit, waiting ${wait}s)`);
      await sleep(wait * 1000 + 500);
      continue;
    }
    if (!response.ok || !response.body) {
      const body = await response.text();
      return {
        answer: "",
        cards: [],
        cited: 0,
        masked: 0,
        removed: 0,
        error: `${response.status} ${body}`,
        ms: Date.now() - started,
      };
    }
    const result: TurnResult = { answer: "", cards: [], cited: 0, masked: 0, removed: 0, ms: 0 };
    for await (const event of readEvents(response.body) as AsyncGenerator<AssistantEvent>) {
      if (event.type === "text") result.answer += event.delta;
      if (event.type === "card") result.cards.push(event.card);
      if (event.type === "sources") result.cited = event.sources.length;
      if (event.type === "masked") result.masked += event.count;
      if (event.type === "done") result.removed = event.removedContacts;
      if (event.type === "error") result.error = event.message;
    }
    result.ms = Date.now() - started;
    return result;
  }
}

function check(expect: Expect, r: TurnResult): string[] {
  const failures: string[] = [];
  if (r.error) failures.push(`error: ${r.error}`);
  if (!r.answer.trim()) failures.push("empty answer");
  if (expect.cites && r.cited === 0) failures.push("cites no source");
  if (expect.card && !r.cards.some((c) => c.kind === expect.card))
    failures.push(`no ${expect.card} card`);
  if (expect.cardName && !r.cards.some((c) => c.kind === "actor" && c.name === expect.cardName)) {
    failures.push(
      `no card for ${expect.cardName} (got ${r.cards.map((c) => (c.kind === "actor" ? c.name : c.kind)).join(", ") || "none"})`,
    );
  }
  if (expect.noCard && r.cards.length)
    failures.push(`unexpected card ${r.cards.map((c) => c.kind).join(", ")}`);
  if (expect.noCardKind && r.cards.some((c) => c.kind === expect.noCardKind)) {
    failures.push(`unexpected ${expect.noCardKind} card`);
  }
  // The server masks again; masked counts what reached it unmasked (the eval sends raw text).
  if (expect.maskedAtLeast !== undefined && r.masked < expect.maskedAtLeast) {
    failures.push(`masked ${r.masked} < ${expect.maskedAtLeast}`);
  }
  if (expect.mentionsAny) {
    const text = r.answer.toLocaleLowerCase("nb");
    if (!expect.mentionsAny.some((w) => text.includes(w.toLocaleLowerCase("nb")))) {
      failures.push(`mentions none of ${expect.mentionsAny.join(" / ")}`);
    }
  }
  if (r.removed > 0) failures.push(`invented contacts removed: ${r.removed}`);
  return failures;
}

const cases = (
  JSON.parse(await readFile(new URL("./questions.json", import.meta.url), "utf8")) as Case[]
).filter((c) => !filter || c.id.startsWith(filter));

let turnsRun = 0;
let turnsPassed = 0;
let casesPassed = 0;
const latencies: number[] = [];
const failures: string[] = [];

for (const c of cases) {
  const messages: { role: "user" | "assistant"; content: string }[] = [];
  let ok = true;
  for (const [i, turn] of c.turns.entries()) {
    process.stdout.write(`${c.id}#${i + 1} ${turn.q.slice(0, 60)}`);
    messages.push({ role: "user", content: turn.q });
    const r = await ask(c.locale, messages);
    turnsRun++;
    latencies.push(r.ms);
    const failed = check(turn.expect, r);
    if (failed.length) {
      ok = false;
      failures.push(`${c.id}#${i + 1}: ${failed.join("; ")}`);
      console.log(`  FAIL (${(r.ms / 1000).toFixed(1)}s) ${failed.join("; ")}`);
    } else {
      turnsPassed++;
      console.log(
        `  ok (${(r.ms / 1000).toFixed(1)}s, cards: ${r.cards.map((x) => x.kind).join(",") || "-"}, cited: ${r.cited})`,
      );
    }
    if (r.error) break;
    messages.push({ role: "assistant", content: r.answer.slice(0, 4000) });
  }
  if (ok) casesPassed++;
}

latencies.sort((a, b) => a - b);
const p = (q: number) =>
  latencies[Math.min(latencies.length - 1, Math.floor(q * latencies.length))] ?? 0;
console.log("\n— Summary —");
console.log(`cases ${casesPassed}/${cases.length}, turns ${turnsPassed}/${turnsRun}`);
console.log(`latency p50 ${(p(0.5) / 1000).toFixed(1)}s, p90 ${(p(0.9) / 1000).toFixed(1)}s`);
if (failures.length) console.log(`failures:\n- ${failures.join("\n- ")}`);
process.exitCode = failures.length ? 1 : 0;
