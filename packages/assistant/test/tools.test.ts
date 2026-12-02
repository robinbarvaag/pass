import { describe, expect, it } from "vitest";
import { findPlaceId, runTool, toolDefinitions } from "../src/tools";
import { fakePorts, ROUTING } from "./fixtures";

describe("tool definitions", () => {
  it("are stable for the same routing data and stream tool input", () => {
    expect(toolDefinitions(ROUTING)).toEqual(toolDefinitions(ROUTING));
    expect(toolDefinitions(ROUTING).map((t) => t.name)).toEqual([
      "resolve_actor",
      "start_flow",
      "estimate_toll",
    ]);
    for (const tool of toolDefinitions(ROUTING)) expect(tool.eager_input_streaming).toBe(true);
  });
});

describe("resolve_actor", () => {
  it("routes an invoice to its sender with an actor card", async () => {
    const out = await runTool(
      "resolve_actor",
      { task: "faktura", invoice_sender: "ferde" },
      fakePorts(),
      "nb",
    );
    expect(out.isError).toBeUndefined();
    expect(out.cards).toHaveLength(1);
    const card = out.cards[0];
    expect(card?.kind).toBe("actor");
    if (card?.kind !== "actor") return;
    expect(card.name).toBe("Ferde");
    expect(card.reason).toBe("Fordi fakturaen kom fra Ferde.");
    expect(card.action?.href).toBe("https://www.ferde.no/faktura");
    expect(card.action?.destination).toBe("ferde.no");
    expect(JSON.parse(out.result).result).toBe("company_found");
  });

  it("routes by postcode", async () => {
    const out = await runTool(
      "resolve_actor",
      { task: "finn-bps", postcode: "5003" },
      fakePorts(),
      "en",
    );
    const card = out.cards[0];
    expect(card?.kind === "actor" && card.reason).toMatch(/^Because postcode 5003 belongs to /);
  });

  it("asks for the missing answer and offers the wizard with what we know", async () => {
    const out = await runTool(
      "resolve_actor",
      { task: "faktura", invoice_sender: "unknown" },
      fakePorts(),
      "nb",
    );
    const result = JSON.parse(out.result);
    expect(result.result).toBe("needs_answer");
    expect(result.question).toBe("hasAgreement");
    expect(out.cards).toEqual([
      {
        kind: "flow",
        flowId: "faktura",
        title: "Veiviser faktura",
        href: "/faktura?invoiceSender=unknown",
        prefilled: ["Fakturaen kom fra: vet ikke"],
      },
    ]);
  });

  it.each([
    [{ task: "parkering" }],
    [{ task: "faktura", postcode: "50031" }],
    [{ task: "faktura", has_agreement: "kanskje" }],
    [{ task: "faktura", fodselsnummer: "01019012345" }],
    ["not an object"],
  ])("rejects invalid input %j without running", async (input) => {
    const out = await runTool("resolve_actor", input, fakePorts(), "nb");
    expect(out.isError).toBe(true);
    expect(out.cards).toEqual([]);
    expect(out.result).toContain("INVALID_INPUT");
  });

  it("treats null as a field that was left out", async () => {
    const out = await runTool(
      "resolve_actor",
      { task: "faktura", invoice_sender: "ferde", postcode: null },
      fakePorts(),
      "nb",
    );
    expect(out.isError).toBeUndefined();
  });
});

describe("start_flow", () => {
  it("links into the wizard with the prefill", async () => {
    const out = await runTool(
      "start_flow",
      { flow_id: "finn-bps", prefill: { postcode: "0150" } },
      fakePorts(),
      "nb",
    );
    expect(out.cards[0]).toMatchObject({
      kind: "flow",
      href: "/finn-bps?postcode=0150",
      prefilled: ["Postnummer: 0150"],
    });
  });

  it("rejects an unknown flow", async () => {
    expect((await runTool("start_flow", { flow_id: "x" }, fakePorts(), "nb")).isError).toBe(true);
  });
});

describe("estimate_toll", () => {
  it("finds places by name", () => {
    expect(findPlaceId("Bergen lufthavn")).toBe("bergen-lufthavn");
    expect(findPlaceId("bergen")).toBe("bergen-sentrum");
    expect(findPlaceId("oslo-lufthavn")).toBe("oslo-lufthavn");
    expect(findPlaceId("Gardermoen")).toBe("oslo-lufthavn");
    expect(findPlaceId("Ålesund")).toBeNull();
  });

  it("estimates a supported trip with both totals", async () => {
    const out = await runTool(
      "estimate_toll",
      { from: "Bergen lufthavn", to: "Bergen sentrum", date: "2026-12-02", time: "07:30" },
      fakePorts(),
      "nb",
    );
    const card = out.cards[0];
    expect(card?.kind).toBe("toll");
    if (card?.kind !== "toll") return;
    expect(card.withoutAgreement).toBeGreaterThan(card.withAgreement);
    expect(card.savings).toBe(card.withoutAgreement - card.withAgreement);
    expect(card.href).toBe("/bompengekalkulator?fra=bergen-lufthavn&til=bergen-sentrum#resultat");
    expect(card.trip).toBe("Personbil, bensin/diesel, 2. desember kl. 07.30");
  });

  it("says so for a trip it cannot estimate, and never invents a price", async () => {
    const out = await runTool("estimate_toll", { from: "Oslo", to: "Tromsø" }, fakePorts(), "nb");
    expect(out.cards).toEqual([]);
    const result = JSON.parse(out.result);
    expect(result.result).toBe("unsupported_trip");
    expect(result.calculator_url).toContain("/bompengekalkulator");
  });

  it("rejects bad vehicle values", async () => {
    const out = await runTool(
      "estimate_toll",
      { from: "Hamar", to: "Lillehammer", vehicle: "traktor" },
      fakePorts(),
      "nb",
    );
    expect(out.isError).toBe(true);
  });
});
