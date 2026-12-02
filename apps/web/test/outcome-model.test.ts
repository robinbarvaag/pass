import type { RouteContext, RoutingData, TaskId } from "@autopass/core/routing";
import { describe, expect, it } from "vitest";
import {
  type ActorResult,
  journeyPurpose,
  type OutcomeActor,
  outcomeAction,
  reasonText,
} from "@/flows/outcome-model";
import { flowStrings } from "@/flows/strings";

const { s } = flowStrings("nb");
const { s: en } = flowStrings("en");

const FRITAK_NEEDS = [{ text: "Brukeravtale med en utsteder om bruk av brikke" }];
const PERMIT_NEEDS = [
  { text: "Gyldig parkeringstillatelse fra kommunen, gyldig i minst to år" },
  ...FRITAK_NEEDS,
];

// The shapes the seed writes (build-seed.ts): BPS, issuer and Epass24.
const ferde: OutcomeActor = {
  name: "Ferde",
  url: "https://ferde.no/",
  handoffs: [
    { purpose: "kontakt", url: "https://ferde.no/" },
    {
      purpose: "fritak",
      fritakId: "forflytningshemmet",
      url: "https://ferde.no/",
      whatYouNeed: PERMIT_NEEDS,
    },
    { purpose: "fritak", url: "https://ferde.no/", whatYouNeed: FRITAK_NEEDS },
  ],
};
const flyt: OutcomeActor = {
  name: "Flyt",
  url: "https://flytpass.no/",
  handoffs: [
    { purpose: "avtale", url: "https://flytpass.no/", whatYouNeed: [{ text: "Avtalekrav" }] },
    { purpose: "kontakt", url: "https://flytpass.no/" },
  ],
};
const epass24: OutcomeActor = {
  name: "Epass24",
  url: "https://www.epass24.com/customer-support",
  handoffs: [
    { purpose: "kontakt", url: "https://www.epass24.com/customer-support" },
    { purpose: "registrering", url: "https://www.epass24.com/customer-support" },
    { purpose: "klage", url: "https://www.epass24.com/appeal/" },
  ],
};

const data: RoutingData = {
  actors: {
    ferde: { kind: "bps", name: "Ferde" },
    flyt: { kind: "issuer", name: "Flyt" },
    epass24: { kind: "epass24", name: "Epass24" },
  },
  kommuner: { "4601": { name: "Bergen", bps: "ferde" } },
  postcodes: { "5003": { place: "Bergen", category: "G", kommuner: ["4601"] } },
  postcodeOverrides: {},
  stations: {},
  fritakTypes: { forflytningshemmet: { basis: "bosted" } },
};

const home: ActorResult = {
  kind: "actor",
  actor: "ferde",
  reason: "bosted",
  // The engine routes «Finn ditt bompengeselskap» like fritak.
  handoff: "fritak",
  via: { postcode: "5003", kommunenr: "4601" },
};
const ctx = (task: TaskId, extra: Partial<RouteContext> = {}): RouteContext => ({ task, ...extra });

describe("journeyPurpose", () => {
  it("makes finn-bps and kontakt contact cards, whatever the engine routed on", () => {
    expect(journeyPurpose("finn-bps", home)).toBe("kontakt");
    expect(
      journeyPurpose("kontakt", {
        kind: "actor",
        actor: "epass24",
        reason: "foreignNoAgreement",
        handoff: "registrering",
      }),
    ).toBe("kontakt");
  });

  it("keeps the engine's purpose in the other journeys", () => {
    expect(journeyPurpose("fritak", home)).toBe("fritak");
    expect(
      journeyPurpose("faktura", { ...home, reason: "invoiceSender", handoff: "faktura" }),
    ).toBe("faktura");
    expect(journeyPurpose("klage", { ...home, reason: "stationOwner", handoff: "klage" })).toBe(
      "klage",
    );
  });
});

describe("outcomeAction", () => {
  it("finn-bps: «Kontakt Ferde», no fritak requirements and no agreement box (5003 bug)", () => {
    const a = outcomeAction(s, ferde, home, ctx("finn-bps", { postcode: "5003" }), "Ferde");
    expect(a).toEqual({
      purpose: "kontakt",
      href: "https://ferde.no/",
      label: "Kontakt Ferde",
      prepare: [],
      agreementNote: false,
    });
  });

  it("fritak: «Søk fritak hos Ferde» with the requirements for the chosen type", () => {
    const typed = outcomeAction(
      s,
      ferde,
      home,
      ctx("fritak", { fritakType: "forflytningshemmet" }),
      "Ferde",
    );
    expect(typed?.label).toBe("Søk fritak hos Ferde");
    expect(typed?.prepare).toEqual(PERMIT_NEEDS.map((n) => n.text));
    expect(typed?.agreementNote).toBe(true);

    const unknown = outcomeAction(
      s,
      ferde,
      home,
      ctx("fritak", { fritakType: "unknown" }),
      "Ferde",
    );
    expect(unknown?.prepare).toEqual(FRITAK_NEEDS.map((n) => n.text));
    expect(unknown?.agreementNote).toBe(true);
  });

  it("faktura at a BPS without an invoice handoff: invoice label, contact URL, nothing else", () => {
    const result: ActorResult = {
      kind: "actor",
      actor: "ferde",
      reason: "invoiceSender",
      handoff: "faktura",
    };
    const a = outcomeAction(s, ferde, result, ctx("faktura", { invoiceSender: "ferde" }), "Ferde");
    expect(a).toEqual({
      purpose: "faktura",
      href: "https://ferde.no/",
      label: "Se fakturaen hos Ferde",
      prepare: [],
      agreementNote: false,
    });
  });

  it("klage at an issuer never borrows the agreement handoff's label or requirements", () => {
    const result: ActorResult = {
      kind: "actor",
      actor: "flyt",
      reason: "agreementIssuer",
      handoff: "klage",
    };
    const a = outcomeAction(s, flyt, result, ctx("klage", { hasAgreement: true }), "Flyt");
    expect(a?.label).toBe("Klag hos Flyt");
    expect(a?.href).toBe("https://flytpass.no/");
    expect(a?.prepare).toEqual([]);
    expect(a?.agreementNote).toBe(false);
  });

  it("klage at Epass24 uses its appeal page", () => {
    const result: ActorResult = {
      kind: "actor",
      actor: "epass24",
      reason: "invoiceSender",
      handoff: "klage",
    };
    const a = outcomeAction(s, epass24, result, ctx("klage"), "Epass24");
    expect(a?.href).toBe("https://www.epass24.com/appeal/");
    expect(a?.label).toBe("Klag hos Epass24");
  });

  it("kontakt for a foreign vehicle: «Kontakt Epass24» on customer support", () => {
    const result: ActorResult = {
      kind: "actor",
      actor: "epass24",
      reason: "foreignNoAgreement",
      handoff: "registrering",
    };
    const a = outcomeAction(en, epass24, result, ctx("kontakt"), "Epass24");
    expect(a?.label).toBe("Contact Epass24");
    expect(a?.href).toBe("https://www.epass24.com/customer-support");
  });

  it("falls back to the website when the actor has neither the purpose nor contact", () => {
    const bare: OutcomeActor = {
      name: "X",
      url: "https://x.example/",
      handoffs: [{ purpose: "avtale", url: "https://x.example/avtale", label: "Bestill brikke" }],
    };
    const result: ActorResult = { ...home, reason: "invoiceSender", handoff: "faktura" };
    const a = outcomeAction(s, bare, result, ctx("faktura"), "X");
    expect(a?.href).toBe("https://x.example/");
    expect(a?.label).toBe("Se fakturaen hos X");
    expect(outcomeAction(s, { name: "Y", handoffs: [] }, result, ctx("faktura"), "Y")).toBeNull();
  });

  it("uses an editor's label only on a handoff for this very purpose", () => {
    const labelled: OutcomeActor = {
      ...ferde,
      handoffs: [{ purpose: "kontakt", url: "https://ferde.no/kontakt", label: "Ring Ferde" }],
    };
    expect(outcomeAction(s, labelled, home, ctx("finn-bps"), "Ferde")?.label).toBe("Ring Ferde");
  });
});

describe("reasonText", () => {
  it("finn-bps says where you live and which company that is, not «behandler saken»", () => {
    expect(reasonText(s, home, "Ferde", data, "finn-bps")).toBe(
      "Du er folkeregistrert i Bergen kommune. Ferde er bompengeselskapet der du bor.",
    );
    expect(reasonText(en, home, "Ferde", data, "finn-bps")).toBe(
      "You are registered as living in Bergen municipality. Ferde is the toll company where you live.",
    );
  });

  it("fritak keeps «behandler saken»", () => {
    expect(reasonText(s, home, "Ferde", data, "fritak")).toBe(
      "Du er folkeregistrert i Bergen kommune. Det er bompengeselskapet der du bor, som behandler saken.",
    );
  });
});
