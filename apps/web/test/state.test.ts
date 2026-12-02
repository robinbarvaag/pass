import type { RoutingData } from "@autopass/core/routing";
import { describe, expect, it } from "vitest";
import {
  backHref,
  carryOf,
  hasInputError,
  hrefWith,
  isPostcodeError,
  PARAM,
  readParams,
  SUBMITTED_PARAM,
  walk,
} from "@/flows/state";
import { errorTitle } from "@/flows/strings";

// A small, hand-made world: one postcode under one BPS, one split between two, one PO box.
const data: RoutingData = {
  actors: {
    fjellinjen: { kind: "bps", name: "Fjellinjen" },
    vegfinans: { kind: "bps", name: "Vegfinans" },
    flyt: { kind: "issuer", name: "Flyt" },
    epass24: { kind: "epass24", name: "Epass24" },
  },
  kommuner: {
    "0301": { name: "Oslo", bps: "fjellinjen" },
    "3201": { name: "Bærum", bps: "vegfinans" },
  },
  postcodes: {
    "0150": { place: "Oslo", category: "G", kommuner: ["0301"] },
    "1337": { place: "Sandvika", category: "G", kommuner: ["0301", "3201"] },
    "0101": { place: "Oslo", category: "P", kommuner: ["0301"] },
  },
  postcodeOverrides: {},
  stations: { "bomring-oslo": { name: "Bomring Oslo", owner: "fjellinjen" } },
  fritakTypes: {},
};

describe("readParams", () => {
  it("keeps the first value, trimmed and capped, and drops empty ones", () => {
    const params = readParams({
      postnummer: ["  0150 ", "9999"],
      avtale: "",
      utsteder: "   ",
      lang: "x".repeat(100),
      none: undefined,
    });
    expect(params).toEqual({ postnummer: "0150", lang: "x".repeat(64) });
  });
});

describe("walk", () => {
  it("asks the first question with no answers and no error", () => {
    const w = walk("finn-bps", {}, data);
    expect(w.result).toMatchObject({ kind: "ask", question: "postcode" });
    expect(w.invalid).toBeUndefined();
    expect(hasInputError(w)).toBe(false);
  });

  it("marks the question invalid when its form was sent without an answer", () => {
    const w = walk("finn-bps", { [SUBMITTED_PARAM]: PARAM.postcode }, data);
    expect(w.result).toMatchObject({ kind: "ask", question: "postcode" });
    expect(w.invalid).toBe("postcode");
    expect(hasInputError(w)).toBe(true);
  });

  it("ignores a submitted marker that names another question", () => {
    const w = walk("kontakt", { [SUBMITTED_PARAM]: PARAM.postcode }, data);
    expect(w.result).toMatchObject({ kind: "ask", question: "hasAgreement" });
    expect(w.invalid).toBeUndefined();
  });

  it("walks answers through the engine to an actor", () => {
    const w = walk("finn-bps", { postnummer: "0150" }, data);
    expect(w.result).toMatchObject({ kind: "actor", actor: "fjellinjen" });
    expect(w.steps).toEqual([{ question: "postcode", param: "postnummer", value: "0150" }]);
    expect(hasInputError(w)).toBe(false);
  });

  it("asks for the kommune when a postcode spans two companies", () => {
    const w = walk("finn-bps", { postnummer: "1337" }, data);
    expect(w.result).toMatchObject({ kind: "ask", question: "kommune" });
    expect(walk("finn-bps", { postnummer: "1337", kommune: "3201" }, data).result).toMatchObject({
      kind: "actor",
      actor: "vegfinans",
    });
  });

  it("rejects an answer the engine cannot use", () => {
    const w = walk("finn-bps", { postnummer: "1337", kommune: "oslo" }, data);
    expect(w.invalid).toBe("kommune");
    expect(hasInputError(w)).toBe(true);
  });

  it("treats a wrong postcode as an input error, not a dead end", () => {
    for (const postnummer of ["12", "9999", "0101"]) {
      const w = walk("finn-bps", { postnummer }, data);
      expect(w.result.kind).toBe("none");
      expect(hasInputError(w)).toBe(true);
    }
    expect(isPostcodeError("svalbard")).toBe(false);
    expect(hasInputError(walk("finn-bps", { postnummer: "9171" }, data))).toBe(false);
  });

  it("never carries the submitted marker on to the next step", () => {
    const w = walk("kontakt", { avtale: "ja", [SUBMITTED_PARAM]: PARAM.hasAgreement }, data);
    expect(w.result).toMatchObject({ kind: "ask", question: "issuer" });
    expect(w.invalid).toBeUndefined();
    const carry = carryOf(w.steps, w.heavy);
    expect(carry).toEqual({ avtale: "ja" });
    expect(carry).not.toHaveProperty(SUBMITTED_PARAM);
  });

  it("keeps the heavy-vehicle filter", () => {
    const w = walk("brikke", { tung: "ja" }, data);
    expect(w.heavy).toBe(true);
    expect(carryOf(w.steps, w.heavy)).toEqual({ tung: "ja" });
  });
});

describe("backHref", () => {
  const base = "/kontakt";
  it("goes to the first page from the first step", () => {
    expect(backHref(walk("kontakt", {}, data), base, "/")).toBe("/");
  });

  it("drops the last answer and nothing else", () => {
    const w = walk("kontakt", { avtale: "ja", utsteder: "flyt", sendt: "utsteder" }, data);
    expect(w.result).toMatchObject({ kind: "actor", actor: "flyt" });
    expect(backHref(w, base, "/")).toBe("/kontakt?avtale=ja");
    expect(backHref(walk("kontakt", { avtale: "ja" }, data), base, "/")).toBe("/kontakt");
  });

  it("builds query strings with hrefWith", () => {
    expect(hrefWith("/x", {})).toBe("/x");
    expect(hrefWith("/x", { a: "1", b: "æ ø" })).toBe("/x?a=1&b=%C3%A6+%C3%B8");
  });
});

describe("errorTitle", () => {
  it("prefixes the title in the page language", () => {
    expect(errorTitle("Finn bompengeselskap", "nb")).toBe("Feil: Finn bompengeselskap");
    expect(errorTitle("Find company", "en")).toBe("Error: Find company");
    expect(errorTitle("Finn bompengeselskap", "de")).toBe("Fehler: Finn bompengeselskap");
    expect(errorTitle("x", "pl")).toBe("Błąd: x");
    expect(errorTitle("x", "es")).toBe("Error: x");
    expect(errorTitle("x", "zz")).toBe("Feil: x");
  });
});
