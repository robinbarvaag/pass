import { describe, expect, it } from "vitest";
import { foldPlaceText, matchRouteQuery, type RoutePlace } from "../../src/search/route-query";

// The shape the calculator page passes: fixture names plus the aliases people type.
const PLACES: RoutePlace[] = [
  { id: "bergen-sentrum", names: ["Bergen sentrum", "Bergen"] },
  {
    id: "bergen-lufthavn",
    names: ["Bergen lufthavn Flesland", "Bergen lufthavn", "Flesland"],
  },
  { id: "oslo-sentrum", names: ["Oslo sentrum", "Oslo"] },
  { id: "oslo-lufthavn", names: ["Oslo lufthavn Gardermoen", "Oslo lufthavn", "Gardermoen"] },
  { id: "tromso-sentrum", names: ["Tromsø sentrum", "Tromsø"] },
  { id: "tromso-lufthavn", names: ["Tromsø lufthavn", "Langnes"] },
  { id: "trondheim-lufthavn", names: ["Trondheim lufthavn Værnes", "Værnes"] },
  { id: "trondheim-sentrum", names: ["Trondheim sentrum", "Trondheim"] },
  { id: "bodo", names: ["Bodø sentrum", "Bodø"] },
  { id: "fauske", names: ["Fauske"] },
];

const FLESLAND_BERGEN = { from: "bergen-lufthavn", to: "bergen-sentrum" };
const match = (q: string) => matchRouteQuery(q, PLACES);

describe("foldPlaceText", () => {
  it("lowercases, drops diacritics and folds the Nordic letters", () => {
    expect(foldPlaceText("Tromsø, Værnes – Bodø!")).toBe("tromso vaernes - bodo");
    expect(foldPlaceText("Łódź  Café")).toBe("lodz cafe");
  });

  it("turns every dash, with or without spaces, into one « - » token", () => {
    expect(foldPlaceText("Flesland-Bergen")).toBe("flesland - bergen");
    expect(foldPlaceText("Flesland — Bergen")).toBe("flesland - bergen");
  });
});

describe("matchRouteQuery", () => {
  it("recognises «fra X til Y»", () => {
    expect(match("fra Flesland til Bergen sentrum")).toEqual(FLESLAND_BERGEN);
  });

  it("recognises «X til Y» without a from word", () => {
    expect(match("Flesland til Bergen")).toEqual(FLESLAND_BERGEN);
  });

  it("recognises «X – Y» with an en dash", () => {
    expect(match("Bergen lufthavn – Bergen sentrum")).toEqual(FLESLAND_BERGEN);
  });

  it("recognises «X-Y» without spaces", () => {
    expect(match("Oslo-Gardermoen")).toEqual({ from: "oslo-sentrum", to: "oslo-lufthavn" });
  });

  it("recognises «bompenger X Y» without a separator", () => {
    expect(match("bompenger Flesland Bergen")).toEqual(FLESLAND_BERGEN);
    expect(match("Flesland Bergen bompenger")).toEqual(FLESLAND_BERGEN);
  });

  it("recognises «hva koster det fra X til Y»", () => {
    expect(match("Hva koster det fra Flesland til Bergen sentrum?")).toEqual(FLESLAND_BERGEN);
    expect(match("hva koster det å kjøre fra Oslo til Gardermoen")).toEqual({
      from: "oslo-sentrum",
      to: "oslo-lufthavn",
    });
    expect(match("hvor mye koster det Bodø til Fauske")).toEqual({ from: "bodo", to: "fauske" });
  });

  it("recognises English «from X to Y» and «X to Y»", () => {
    expect(match("from Bergen airport to Bergen")).toBeNull();
    expect(match("from Flesland to Bergen")).toEqual(FLESLAND_BERGEN);
    expect(match("Gardermoen to Oslo")).toEqual({ from: "oslo-lufthavn", to: "oslo-sentrum" });
    expect(match("How much is the toll from Værnes to Trondheim?")).toEqual({
      from: "trondheim-lufthavn",
      to: "trondheim-sentrum",
    });
  });

  it("recognises German, Spanish and Polish from/to words", () => {
    expect(match("Maut von Flesland nach Bergen")).toEqual(FLESLAND_BERGEN);
    expect(match("¿Cuánto cuesta de Flesland a Bergen?")).toEqual(FLESLAND_BERGEN);
    expect(match("ile kosztuje z Flesland do Bergen")).toEqual(FLESLAND_BERGEN);
  });

  it("ignores case and diacritics in place names", () => {
    expect(match("TROMSO TIL LANGNES")).toEqual({
      from: "tromso-sentrum",
      to: "tromso-lufthavn",
    });
    expect(match("fra vaernes til trondheim")).toEqual({
      from: "trondheim-lufthavn",
      to: "trondheim-sentrum",
    });
  });

  it("matches the longest name, so «Bergen lufthavn» is not «Bergen»", () => {
    expect(match("Bergen lufthavn til Bergen")).toEqual(FLESLAND_BERGEN);
    expect(match("Bergen til Bergen lufthavn")).toEqual({
      from: "bergen-sentrum",
      to: "bergen-lufthavn",
    });
  });

  it("accepts the place id as a name", () => {
    expect(match("bergen-lufthavn til bergen-sentrum")).toEqual(FLESLAND_BERGEN);
  });

  it("returns null for the same place twice", () => {
    expect(match("fra Flesland til Bergen lufthavn")).toBeNull();
    expect(match("Bergen - Bergen")).toBeNull();
  });

  it("returns null when one end is not a known place", () => {
    expect(match("fra Flesland til Voss")).toBeNull();
    expect(match("faktura til Bergen")).toBeNull();
    expect(match("Hamar til Lillehammer")).toBeNull();
  });

  it("does not read two side-by-side place names as a trip without a price word", () => {
    expect(match("Flesland Bergen")).toBeNull();
    expect(match("Bergen sentrum")).toBeNull();
  });

  it("leaves ordinary searches alone", () => {
    expect(match("faktura uten brikke")).toBeNull();
    expect(match("klage på passering")).toBeNull();
    expect(match("")).toBeNull();
    expect(match("Bergen")).toBeNull();
  });

  it("looks only at the first 200 characters", () => {
    expect(match(`${"x ".repeat(120)}Flesland til Bergen`)).toBeNull();
  });
});
