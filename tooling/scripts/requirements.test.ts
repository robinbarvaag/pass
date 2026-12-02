import { describe, expect, it } from "vitest";
import { SECTIONS } from "../../apps/web/src/roadmap/data";
import {
  checkRequirements,
  compareWithRoadmap,
  EXPECTED_IDS,
  loadRequirements,
} from "./requirements-check";

// The real file: keeps docs/tender/requirements.yaml valid in `bun run check`, including that
// every evidence path exists and that it agrees with the roadmap page.
describe("docs/tender/requirements.yaml", () => {
  it("is valid and every evidence path exists", () => {
    expect(checkRequirements(loadRequirements())).toEqual([]);
  });

  it("has the same status as the roadmap (apps/web/src/roadmap/data.ts)", () => {
    expect(compareWithRoadmap(loadRequirements(), SECTIONS)).toEqual([]);
  });
});

// A minimal valid document, built in memory. The file system and package scripts are faked.
const kEntry = (id: string) => ({
  id,
  type: "M",
  text: "Krav",
  answer: ["B"],
  plan: ["6.6"],
  status: "done",
  evidence: [{ path: "packages/core/src/routing/resolve-actor.ts" }],
});
const otherEntry = (id: string) => ({
  id,
  line: 62,
  text: "Mål",
  response: "Svar",
  plan: ["4"],
  related: ["K31"],
  status: "out-of-scope",
  note: "Tjeneste",
  evidence: [],
});
const valid = () => ({
  requirements: EXPECTED_IDS.requirements.map(kEntry),
  scope: EXPECTED_IDS.scope.map(otherEntry),
  goals: EXPECTED_IDS.goals.map(otherEntry),
  benefits: EXPECTED_IDS.benefits.map(otherEntry),
});
const options = {
  root: "/repo",
  exists: (p: string) => !p.replace(/\\/g, "/").includes("missing"),
  scripts: (dir: string) => (dir === "packages/core" ? { test: "vitest run" } : null),
};
const check = (doc: unknown) => checkRequirements(doc, options);

describe("checkRequirements", () => {
  it("accepts a complete document", () => {
    expect(check(valid())).toEqual([]);
  });

  it("finds a missing and a duplicated id", () => {
    const doc = valid();
    doc.requirements = doc.requirements.filter((r) => r.id !== "K07");
    doc.requirements.push(kEntry("K31"));
    expect(check(doc)).toEqual(
      expect.arrayContaining(["requirements: K07 is missing", "requirements: K31 appears 2 times"]),
    );
  });

  it("rejects an unexpected id and a missing list", () => {
    const { benefits: _, ...doc } = valid();
    doc.requirements.push(kEntry("K44"));
    const problems = check(doc);
    expect(problems).toContain("benefits: missing list");
    expect(problems.some((p) => p.includes("K44: unexpected id"))).toBe(true);
  });

  it("rejects invalid enums", () => {
    const doc = valid();
    Object.assign(doc.requirements[0] ?? {}, { type: "X", status: "ferdig", answer: ["B", "W"] });
    const problems = check(doc).join("\n");
    expect(problems).toContain("K01: type must be M or E");
    expect(problems).toContain("K01: status must be one of done, partial, todo, out-of-scope");
    expect(problems).toContain("K01: unknown answer kind «W»");
  });

  it("rejects a missing evidence path, and done without any path", () => {
    const doc = valid();
    Object.assign(doc.requirements[1] ?? {}, { evidence: [{ path: "apps/missing.ts" }] });
    Object.assign(doc.requirements[2] ?? {}, {
      evidence: [{ command: "bun run --cwd packages/core test" }],
    });
    const problems = check(doc).join("\n");
    expect(problems).toContain("K02.evidence[0]: path does not exist: apps/missing.ts");
    expect(problems).toContain("K03: status «done» needs at least one evidence path");
  });

  it("rejects paths outside the repo and unknown scripts", () => {
    const doc = valid();
    Object.assign(doc.requirements[3] ?? {}, {
      evidence: [
        { path: "../outside.ts" },
        { path: "packages/core/src/routing/resolve-actor.ts" },
        { command: "bun run --cwd packages/core lint" },
        { command: "bun run --cwd packages/nope test" },
      ],
    });
    const problems = check(doc).join("\n");
    expect(problems).toContain("K04.evidence[0]: path must be repo-relative");
    expect(problems).toContain("no script «lint» in packages/core/package.json");
    expect(problems).toContain("no package.json in packages/nope");
  });

  it("needs a note when a requirement is not done, and known K ids in related", () => {
    const doc = valid();
    const { note: _, ...withoutNote } = otherEntry("S04");
    doc.scope[3] = { ...withoutNote, related: ["K99"] } as ReturnType<typeof otherEntry>;
    const problems = check(doc).join("\n");
    expect(problems).toContain("S04: status «out-of-scope» needs a note saying why");
    expect(problems).toContain("S04: related «K99» is not a K id");
  });

  it("flags unknown keys, so a typo is not silently ignored", () => {
    const doc = valid();
    Object.assign(doc.requirements[4] ?? {}, { evidense: [] });
    expect(check(doc)).toContain("requirements[4] K05: unknown key «evidense»");
  });
});

describe("compareWithRoadmap", () => {
  it("warns where the roadmap says something else, and maps «out» to out-of-scope", () => {
    const doc = valid();
    Object.assign(doc.requirements[16] ?? {}, { status: "out-of-scope", note: "IaC" });
    const sections = [
      {
        items: [
          { id: "K17 / K38", status: "out" },
          { id: "K42", status: "partial" },
          { id: "T-08", status: "done" },
        ],
      },
    ];
    expect(compareWithRoadmap(doc, sections)).toEqual([
      "K38: «done» here, «out» in the roadmap",
      "K42: «done» here, «partial» in the roadmap",
    ]);
  });
});
