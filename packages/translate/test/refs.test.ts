import { describe, expect, it } from "vitest";
import {
  collectReferenced,
  publishedId,
  referencedIds,
  scopeUnits,
  unscopeTranslations,
} from "../src";

type D = { _id: string; _type: string; [k: string]: unknown };
const ref = (id: string) => ({ _type: "reference", _ref: id });

describe("referencedIds", () => {
  it("finds references at any depth, once, as published ids", () => {
    const doc = {
      _id: "home",
      _type: "home",
      tasks: [
        { _key: "t0", ...ref("task-a") },
        { _key: "t1", ...ref("drafts.task-b") },
      ],
      nested: { deep: [{ handoff: { actor: ref("actor-x") } }, ref("task-a")] },
    };
    expect(referencedIds(doc)).toEqual(["task-a", "task-b", "actor-x"]);
  });

  it("strips draft and version prefixes", () => {
    expect(publishedId("drafts.task-a")).toBe("task-a");
    expect(publishedId("versions.r1.task-a")).toBe("task-a");
    expect(publishedId("task-a")).toBe("task-a");
  });
});

describe("collectReferenced", () => {
  const store: Record<string, D> = {
    home: { _id: "home", _type: "home", tasks: [ref("task-a"), ref("task-b"), ref("page-nb-x")] },
    "task-a": { _id: "task-a", _type: "task", rules: [ref("rule-1"), ref("home")] },
    "task-b": { _id: "drafts.task-b", _type: "task", rules: [ref("rule-1")] },
    "rule-1": { _id: "rule-1", _type: "rule", fritak: ref("fritak-1") },
    "fritak-1": { _id: "fritak-1", _type: "fritakType" },
    "page-nb-x": { _id: "page-nb-x", _type: "page", tasks: [ref("task-c")] },
  };
  const load = async (ids: string[]) => ids.flatMap((id) => (store[id] ? [store[id]] : []));
  const accept = (d: D) => d._type !== "page";
  const ids = (docs: D[]) => docs.map((d) => d._id);

  it("follows references breadth first, skips the source and other types", async () => {
    const out = await collectReferenced(store.home as D, { load, accept });
    expect(ids(out.docs)).toEqual(["task-a", "drafts.task-b", "rule-1", "fritak-1"]);
    expect(ids(out.skipped)).toEqual(["page-nb-x"]);
    expect(out.truncated).toBe(false);
  });

  it("stops at maxDepth", async () => {
    const out = await collectReferenced(store.home as D, { load, accept, maxDepth: 1 });
    expect(ids(out.docs)).toEqual(["task-a", "drafts.task-b"]);
  });

  it("also follows documents that point to the collected ones, when asked", async () => {
    const pointsTo: Record<string, string[]> = { "task-a": ["rule-2", "drafts.rule-3"] };
    store["rule-2"] = { _id: "rule-2", _type: "rule", tasks: [ref("task-a")] };
    store["rule-3"] = { _id: "drafts.rule-3", _type: "rule", tasks: [ref("task-a")] };
    const incoming = async (docs: { _id: string }[]) =>
      docs.flatMap((d) => pointsTo[d._id.replace(/^drafts\./, "")] ?? []);

    const fromHome = await collectReferenced(store.home as D, { load, accept, incoming });
    expect(ids(fromHome.docs)).toEqual([
      "task-a",
      "drafts.task-b",
      "rule-1",
      "rule-2",
      "drafts.rule-3",
      "fritak-1",
    ]);

    // Starting at the task: its rules come first, then what they point to.
    const notHome = (d: D) => accept(d) && d._type !== "home";
    const fromTask = await collectReferenced(store["task-a"] as D, {
      load,
      accept: notHome,
      incoming,
    });
    expect(ids(fromTask.docs)).toEqual(["rule-1", "rule-2", "drafts.rule-3", "fritak-1"]);
  });

  it("stops at the limit and says so", async () => {
    const out = await collectReferenced(store.home as D, { load, accept, limit: 1 });
    expect(ids(out.docs)).toEqual(["task-a"]);
    expect(out.truncated).toBe(true);
  });
});

describe("scoped units", () => {
  it("round-trips ids per document", () => {
    const units = [
      { id: 'title[_key=="nb"]', path: ["title"], kind: "plain" as const, text: "Hei" },
    ];
    const scoped = scopeUnits("task-a", units);
    expect(scoped[0]?.id).toBe('task-a::title[_key=="nb"]');
    const back = unscopeTranslations("task-a", {
      'task-a::title[_key=="nb"]': "Hi",
      "task-b::title": "Other",
    });
    expect([...back]).toEqual([['title[_key=="nb"]', "Hi"]]);
  });
});
