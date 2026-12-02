import { describe, expect, it } from "vitest";
import { citedNumbers, retrievalQueries, retrieve, splitPassages } from "../src/retrieval";
import { CORPUS } from "./fixtures";

describe("retrieve", () => {
  it("ranks the invoice task and the payment page first for an invoice question", () => {
    const sources = retrieve(
      [{ role: "user", content: "Jeg har fått faktura fra Fjellinjen" }],
      CORPUS,
    );
    expect(
      sources
        .map((s) => s.id)
        .slice(0, 2)
        .sort(),
    ).toEqual(["page-betaling", "task-faktura"]);
    expect(sources.map((s) => s.n)).toEqual(sources.map((_, i) => i + 1));
  });

  it("keeps the earlier question in play for a short follow-up", () => {
    const messages = [
      { role: "user" as const, content: "Jeg har fått faktura fra Fjellinjen" },
      { role: "assistant" as const, content: "Kontakt Fjellinjen." },
      { role: "user" as const, content: "Hva om jeg har brikke?" },
    ];
    expect(retrievalQueries(messages)).toEqual([
      "Hva om jeg har brikke?",
      "Jeg har fått faktura fra Fjellinjen Hva om jeg har brikke?",
    ]);
    const ids = retrieve(messages, CORPUS).map((s) => s.id);
    expect(ids).toContain("page-brikke");
    expect(ids).toContain("page-betaling");
  });

  it("is deterministic and finds nothing for an unrelated question", () => {
    const q = [{ role: "user" as const, content: "brikke rabatt" }];
    expect(retrieve(q, CORPUS)).toEqual(retrieve(q, CORPUS));
    expect(retrieve([{ role: "user", content: "oppskrift på pannekaker" }], CORPUS)).toEqual([]);
  });

  it("limits the number of sources", () => {
    expect(
      retrieve([{ role: "user", content: "faktura brikke fritak betaling" }], CORPUS, {
        maxSources: 2,
      }),
    ).toHaveLength(2);
  });
});

describe("splitPassages", () => {
  it("joins paragraphs up to the size and splits long ones at sentence ends", () => {
    const text = ["A".repeat(50), "B".repeat(50), `${"C".repeat(80)}. ${"D".repeat(80)}.`].join(
      "\n\n",
    );
    expect(splitPassages(text, 120)).toEqual([
      `${"A".repeat(50)}\n${"B".repeat(50)}`,
      `${"C".repeat(80)}.`,
      `${"D".repeat(80)}.`,
    ]);
  });
});

describe("citedNumbers", () => {
  it("reads [1], [2, 3] and ranges in order of first use", () => {
    expect(citedNumbers("A [2]. B [1, 3]. C [2].")).toEqual([2, 1, 3]);
    expect(citedNumbers("Ingen kilder her.")).toEqual([]);
  });
});
