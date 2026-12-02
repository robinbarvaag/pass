// Checks docs/tender/requirements.yaml (PLAN T-02): every requirement K01–K43 and S01–S09,
// G1–G3, B1–B3 exactly once, valid enums, and evidence paths that exist in the repo.
// Compares the status with the hand-maintained roadmap (apps/web/src/roadmap/data.ts) and warns
// when they differ.
//
//   bun run --cwd tooling/scripts requirements
//
// The checks are pure functions; requirements.test.ts runs them in `bun run check`.

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parse } from "yaml";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const REQUIREMENTS_FILE = path.join(ROOT, "docs/tender/requirements.yaml");
const ROADMAP_FILE = path.join(ROOT, "apps/web/src/roadmap/data.ts");

export const STATUSES = ["done", "partial", "todo", "out-of-scope"] as const;
export const TYPES = ["M", "E"] as const;
export const ANSWER_KINDS = ["B", "S", "Ref", "Org", "P"] as const;

export type Status = (typeof STATUSES)[number];
export type ListName = "requirements" | "scope" | "goals" | "benefits";

const ids = (prefix: string, count: number, width: number) =>
  Array.from({ length: count }, (_, i) => `${prefix}${String(i + 1).padStart(width, "0")}`);

/** The ids PLAN §2.1 and §2.2 define, per list in the YAML. */
export const EXPECTED_IDS: Record<ListName, string[]> = {
  requirements: ids("K", 43, 2),
  scope: ids("S", 9, 2),
  goals: ids("G", 3, 1),
  benefits: ids("B", 3, 1),
};

const COMMON_KEYS = ["id", "text", "plan", "status", "note", "evidence"];
const ALLOWED_KEYS: Record<ListName, Set<string>> = {
  requirements: new Set([...COMMON_KEYS, "type", "option", "answer", "answerNote"]),
  scope: new Set([...COMMON_KEYS, "line", "response", "related"]),
  goals: new Set([...COMMON_KEYS, "line", "response", "related"]),
  benefits: new Set([...COMMON_KEYS, "line", "response", "related"]),
};

export type CheckOptions = {
  /** Repo root that evidence paths are relative to. */
  root?: string;
  /** Injected for tests; defaults to the file system. */
  exists?: (absolutePath: string) => boolean;
  /** The scripts map of a package.json in `dir` (relative to root), or null if there is none. */
  scripts?: (dir: string) => Record<string, string> | null;
};

type Entry = Record<string, unknown>;

const isRecord = (v: unknown): v is Entry =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
const includes = <T extends string>(list: readonly T[], v: unknown): v is T =>
  typeof v === "string" && (list as readonly string[]).includes(v);

function readScripts(root: string) {
  return (dir: string): Record<string, string> | null => {
    const file = path.join(root, dir, "package.json");
    if (!existsSync(file)) return null;
    const json: unknown = JSON.parse(readFileSync(file, "utf8"));
    return isRecord(json) && isRecord(json.scripts) ? (json.scripts as Record<string, string>) : {};
  };
}

/** A repo-relative path: forward slashes, no leading slash, no drive letter and no «..». */
function isRepoRelative(p: string): boolean {
  return (
    !p.startsWith("/") && !/^[a-z]:/i.test(p) && !p.includes("\\") && !p.split("/").includes("..")
  );
}

function checkCommand(
  where: string,
  command: string,
  root: string,
  exists: (p: string) => boolean,
  scripts: (dir: string) => Record<string, string> | null,
): string[] {
  const problems: string[] = [];
  // «cd <dir> && …»: the directory must exist.
  const cd = /^cd (\S+) &&/.exec(command);
  if (cd?.[1] && (!isRepoRelative(cd[1]) || !exists(path.join(root, cd[1])))) {
    problems.push(`${where}: command changes to a missing directory: ${cd[1]}`);
  }
  // «bun run [--cwd <dir>] <script>»: the script must be in that package.json.
  const run = /^bun run (?:--cwd (\S+) )?([\w:.-]+)/.exec(command);
  if (run?.[2]) {
    const dir = run[1] ?? ".";
    const map = isRepoRelative(dir) ? scripts(dir) : null;
    if (!map) problems.push(`${where}: no package.json in ${dir} for: ${command}`);
    else if (!(run[2] in map))
      problems.push(`${where}: no script «${run[2]}» in ${dir}/package.json`);
  }
  return problems;
}

function checkEvidence(
  where: string,
  evidence: unknown,
  status: unknown,
  root: string,
  exists: (p: string) => boolean,
  scripts: (dir: string) => Record<string, string> | null,
): string[] {
  if (!Array.isArray(evidence)) return [`${where}: evidence must be a list (use [] for none)`];
  const problems: string[] = [];
  let paths = 0;
  evidence.forEach((item, i) => {
    const at = `${where}.evidence[${i}]`;
    if (!isRecord(item)) {
      problems.push(`${at}: must be {path} or {command}`);
      return;
    }
    for (const key of Object.keys(item)) {
      if (!["path", "command", "note"].includes(key)) problems.push(`${at}: unknown key «${key}»`);
    }
    if ("note" in item && !isText(item.note)) problems.push(`${at}: note must be text`);
    const hasPath = "path" in item;
    const hasCommand = "command" in item;
    if (hasPath === hasCommand) {
      problems.push(`${at}: needs exactly one of path or command`);
      return;
    }
    if (hasPath) {
      if (!isText(item.path) || !isRepoRelative(item.path)) {
        problems.push(`${at}: path must be repo-relative with forward slashes`);
      } else if (!exists(path.join(root, item.path))) {
        problems.push(`${at}: path does not exist: ${item.path}`);
      } else {
        paths++;
      }
    } else if (!isText(item.command)) {
      problems.push(`${at}: command must be text`);
    } else {
      problems.push(...checkCommand(at, item.command, root, exists, scripts));
    }
  });
  if ((status === "done" || status === "partial") && paths === 0) {
    problems.push(`${where}: status «${String(status)}» needs at least one evidence path`);
  }
  return problems;
}

function checkEntry(list: ListName, entry: Entry, where: string, kIds: Set<string>): string[] {
  const problems: string[] = [];
  for (const key of Object.keys(entry)) {
    if (!ALLOWED_KEYS[list].has(key)) problems.push(`${where}: unknown key «${key}»`);
  }
  if (!isText(entry.text)) problems.push(`${where}: text is required`);
  if (
    !Array.isArray(entry.plan) ||
    entry.plan.length === 0 ||
    !entry.plan.every((p) => isText(p))
  ) {
    problems.push(`${where}: plan must be a non-empty list of plan sections`);
  }
  if (!includes(STATUSES, entry.status)) {
    problems.push(`${where}: status must be one of ${STATUSES.join(", ")}`);
  }
  if ("note" in entry && !isText(entry.note)) problems.push(`${where}: note must be text`);
  if (entry.status !== "done" && !isText(entry.note)) {
    problems.push(`${where}: status «${String(entry.status)}» needs a note saying why`);
  }

  if (list === "requirements") {
    if (!includes(TYPES, entry.type)) problems.push(`${where}: type must be M or E`);
    if ("option" in entry && typeof entry.option !== "boolean") {
      problems.push(`${where}: option must be true or false`);
    }
    const answer = entry.answer;
    if (!Array.isArray(answer) || answer.length === 0) {
      problems.push(`${where}: answer must be a non-empty list of ${ANSWER_KINDS.join(", ")}`);
    } else {
      for (const a of answer) {
        if (!includes(ANSWER_KINDS, a))
          problems.push(`${where}: unknown answer kind «${String(a)}»`);
      }
      if (new Set(answer).size !== answer.length) problems.push(`${where}: answer has duplicates`);
    }
    if ("answerNote" in entry && !isText(entry.answerNote)) {
      problems.push(`${where}: answerNote must be text`);
    }
  } else {
    if (!Number.isInteger(entry.line)) problems.push(`${where}: line must be a line number`);
    if (!isText(entry.response)) problems.push(`${where}: response is required`);
    if (!Array.isArray(entry.related)) {
      problems.push(`${where}: related must be a list of K ids (use [] for none)`);
    } else {
      for (const r of entry.related) {
        if (typeof r !== "string" || !kIds.has(r)) {
          problems.push(`${where}: related «${String(r)}» is not a K id`);
        }
      }
    }
  }
  return problems;
}

/** All problems in a parsed requirements document. Empty means valid. */
export function checkRequirements(doc: unknown, options: CheckOptions = {}): string[] {
  const root = options.root ?? ROOT;
  const exists = options.exists ?? existsSync;
  const scripts = options.scripts ?? readScripts(root);
  if (!isRecord(doc)) return ["the document must be a mapping"];

  const problems: string[] = [];
  const kIds = new Set(EXPECTED_IDS.requirements);
  for (const list of Object.keys(EXPECTED_IDS) as ListName[]) {
    const entries = doc[list];
    if (!Array.isArray(entries)) {
      problems.push(`${list}: missing list`);
      continue;
    }
    const seen = new Map<string, number>();
    entries.forEach((entry, i) => {
      const id = isRecord(entry) && typeof entry.id === "string" ? entry.id : null;
      const where = `${list}[${i}]${id ? ` ${id}` : ""}`;
      if (!isRecord(entry) || !id) {
        problems.push(`${where}: needs an id`);
        return;
      }
      seen.set(id, (seen.get(id) ?? 0) + 1);
      if (!EXPECTED_IDS[list].includes(id)) problems.push(`${where}: unexpected id`);
      problems.push(...checkEntry(list, entry, where, kIds));
      problems.push(...checkEvidence(where, entry.evidence, entry.status, root, exists, scripts));
    });
    for (const id of EXPECTED_IDS[list]) {
      const n = seen.get(id) ?? 0;
      if (n === 0) problems.push(`${list}: ${id} is missing`);
      if (n > 1) problems.push(`${list}: ${id} appears ${n} times`);
    }
  }
  return problems;
}

/** The roadmap's statuses (apps/web/src/roadmap/data.ts) in this file's vocabulary. */
const ROADMAP_STATUS: Record<string, Status> = {
  done: "done",
  partial: "partial",
  "in-progress": "partial",
  todo: "todo",
  out: "out-of-scope",
};

export type RoadmapSectionLike = { items: { id: string; status: string }[] };

/** Requirements whose status differs from the roadmap item that names them. */
export function compareWithRoadmap(doc: unknown, sections: RoadmapSectionLike[]): string[] {
  if (!isRecord(doc)) return [];
  const statusById = new Map<string, unknown>();
  for (const list of Object.keys(EXPECTED_IDS) as ListName[]) {
    const entries = doc[list];
    if (!Array.isArray(entries)) continue;
    for (const e of entries)
      if (isRecord(e) && typeof e.id === "string") statusById.set(e.id, e.status);
  }
  const warnings: string[] = [];
  for (const section of sections) {
    for (const item of section.items) {
      for (const id of item.id.split("/").map((s) => s.trim())) {
        if (!/^[KSGB]\d+$/.test(id) || !statusById.has(id)) continue;
        const expected = ROADMAP_STATUS[item.status];
        const actual = statusById.get(id);
        if (expected && actual !== expected) {
          warnings.push(`${id}: «${String(actual)}» here, «${item.status}» in the roadmap`);
        }
      }
    }
  }
  return warnings;
}

export function loadRequirements(file = REQUIREMENTS_FILE): unknown {
  return parse(readFileSync(file, "utf8"));
}

async function main() {
  const doc = loadRequirements();
  const problems = checkRequirements(doc);
  const { SECTIONS } = (await import(pathToFileURL(ROADMAP_FILE).href)) as {
    SECTIONS: RoadmapSectionLike[];
  };
  const warnings = compareWithRoadmap(doc, SECTIONS);

  for (const w of warnings) console.warn(`advarsel: ${w}`);
  if (problems.length) {
    for (const p of problems) console.error(`feil: ${p}`);
    console.error(`\n${problems.length} feil i ${path.relative(ROOT, REQUIREMENTS_FILE)}`);
    process.exit(1);
  }

  const counts = new Map<string, number>();
  if (isRecord(doc)) {
    for (const list of Object.keys(EXPECTED_IDS) as ListName[]) {
      for (const e of doc[list] as Entry[]) {
        counts.set(String(e.status), (counts.get(String(e.status)) ?? 0) + 1);
      }
    }
  }
  const summary = STATUSES.map((s) => `${s} ${counts.get(s) ?? 0}`).join(", ");
  console.log(`requirements.yaml er gyldig: ${summary}.`);
}

if (import.meta.main) await main();
