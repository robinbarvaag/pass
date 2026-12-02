import { describe, expect, it } from "vitest";
import { ContactAllowList, StreamingSanitizer, sanitizeContacts } from "../src/contacts";

const R = "[fjernet]";

function allowList() {
  return new ContactAllowList()
    .addUrl("https://autopass.no")
    .addUrl("/faktura")
    .addText(
      "Kundeservice: 22 07 30 00, post@fjellinjen.no, https://www.fjellinjen.no/kontakt-oss/",
    )
    .addPhone("+47 51 00 00 00");
}

describe("sanitizeContacts", () => {
  it("keeps contacts that come from a source or a tool result", () => {
    const text =
      "Ring 22 07 30 00 eller skriv til post@fjellinjen.no. Se [Kontakt](https://fjellinjen.no/kontakt-oss) eller [Faktura](/faktura). Ferde: 51000000.";
    expect(sanitizeContacts(text, allowList(), R)).toEqual({ text, removed: 0 });
  });

  it("removes invented phone numbers, e-mails and links", () => {
    const result = sanitizeContacts(
      "Ring 815 44 300 eller skriv til kundeservice@ferde.no. Se https://ferde.no/faktura/klage.",
      allowList(),
      R,
    );
    expect(result.text).toBe(`Ring ${R} eller skriv til ${R}. Se ${R}.`);
    expect(result.removed).toBe(3);
  });

  it("keeps the words of a markdown link whose target is invented", () => {
    const result = sanitizeContacts("Les [klagesiden](/klage-paa-faktura) først.", allowList(), R);
    expect(result).toEqual({ text: "Les klagesiden først.", removed: 1 });
  });

  it("allows the front page of a site we already link to, not invented deep links", () => {
    const allow = allowList();
    expect(allow.hasUrl("fjellinjen.no")).toBe(true);
    expect(allow.hasUrl("https://www.fjellinjen.no/")).toBe(true);
    expect(allow.hasUrl("https://fjellinjen.no/finnes-ikke")).toBe(false);
    expect(allow.hasUrl("autopass.no")).toBe(true);
  });

  it("does not take amounts, dates or postcodes for phone numbers", () => {
    const text = "Det kostet 21 000 000 kr i 2026, og postnummer 5003 gjelder fra 02.12.2026.";
    expect(sanitizeContacts(text, new ContactAllowList(), R)).toEqual({ text, removed: 0 });
  });
});

describe("StreamingSanitizer", () => {
  it("never lets a contact through split across deltas", () => {
    const s = new StreamingSanitizer(allowList(), R);
    const deltas = ["Du kan ringe 815 ", "44 3", "00 i dag. ", "Eller 22 07 ", "30 00."];
    const out = deltas.map((d) => s.push(d)).join("") + s.end();
    expect(out).toBe(`Du kan ringe ${R} i dag. Eller 22 07 30 00.`);
    expect(s.removed).toBe(1);
  });

  it("holds text back only until a sentence ends", () => {
    const s = new StreamingSanitizer(allowList(), R);
    expect(s.push("Hei")).toBe("");
    expect(s.push(" der. Neste")).toBe("Hei der. ");
    expect(s.end()).toBe("Neste");
  });
});
