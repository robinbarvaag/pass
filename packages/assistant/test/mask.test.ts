import { describe, expect, it } from "vitest";
import { maskPersonalData } from "../src/mask";

describe("maskPersonalData", () => {
  it.each([
    [
      "Fødselsnummeret mitt er 01019012345",
      "Fødselsnummeret mitt er [fødselsnummer]",
      "fodselsnummer",
    ],
    ["fnr 010190 12345 ok", "fnr [fødselsnummer] ok", "fodselsnummer"],
    ["skriv til ola.nordmann@example.com nå", "skriv til [e-post] nå", "email"],
    ["ring meg på 912 34 567", "ring meg på [telefonnummer]", "phone"],
    ["ring 91234567", "ring [telefonnummer]", "phone"],
    ["ring +47 22 07 30 00", "ring [telefonnummer]", "phone"],
    ["bilen min er EL 12345", "bilen min er [registreringsnummer]", "plate"],
    ["bilen min er el12345", "bilen min er [registreringsnummer]", "plate"],
    ["skilt AB 1234 i går", "skilt [registreringsnummer] i går", "plate"],
    ["KID 123456789012345", "KID [nummer]", "number"],
  ])("masks %s", (input, expected, kind) => {
    const result = maskPersonalData(input);
    expect(result.text).toBe(expected);
    expect(result.count).toBe(1);
    expect(result.kinds).toEqual([kind]);
  });

  it.each([
    "Jeg har fått faktura fra Fjellinjen",
    "Hva koster det å kjøre i 2026?",
    "Hva er reglene fra 1. januar 2026, er 2026 annerledes?",
    "Postnummer 5003 og 4020",
    "Fakturaen var på 1 250 kr",
    "Passeringen var 02.12.2026 kl 07.30",
    "Rushtid 06:30–08:59",
  ])("leaves ordinary text alone: %s", (input) => {
    const result = maskPersonalData(input);
    expect(result.text).toBe(input);
    expect(result.count).toBe(0);
  });

  it("counts several values and uses the page language", () => {
    const result = maskPersonalData("My plate is AB 12345 and my phone 91234567", "en");
    expect(result.text).toBe("My plate is [registration number] and my phone [phone number]");
    expect(result.count).toBe(2);
  });

  it("is idempotent", () => {
    const once = maskPersonalData("ring 912 34 567, epost a@b.no").text;
    expect(maskPersonalData(once).text).toBe(once);
  });
});
