import { describe, expect, it } from "vitest";
import { type PassageQuote, quoteTrip, type TollStation, takstgruppeFor } from "../src";
import { BERGEN_RUSH, northRoute, SATURDAY, station, TUESDAY, trip } from "./helpers";

// Golden tests (PLAN §6.8): each case is a small, hand-checked trip on a straight road.
// The car does 1 km per minute, so km 20 is passed 20 minutes after departure.

const codes = (p: PassageQuote | undefined, scenario: "withAgreement" | "withoutAgreement") =>
  p?.[scenario].rules.map((r) => r.code) ?? [];

const chips = (p: PassageQuote | undefined) =>
  p?.withAgreement.rules.flatMap((r) => (r.chip ? [r.chip] : [])) ?? [];

function quote(stations: TollStation[], t = trip(), km = 60) {
  return quoteTrip({ route: northRoute(km), stations, trip: t });
}

describe("matching", () => {
  it("1. no stations: nothing to pay and nothing to explain", () => {
    const q = quote([]);
    expect(q.passages).toEqual([]);
    expect(q.withAgreement).toEqual({ kroner: 0, rules: [] });
    expect(q.withoutAgreement.kroner).toBe(0);
    expect(q.savings).toBe(0);
  });

  it("2. a station 30 m from the road counts; one 100 m away does not", () => {
    const q = quote([station(10, { name: "Nær" }, 30), station(20, { name: "Fjern" }, 100)]);
    expect(q.passages.map((p) => p.station.name)).toEqual(["Nær"]);
  });

  it("2b. without a measured road bearing, only a station right on the road (≤15 m) counts", () => {
    const unmeasured = (s: TollStation): TollStation => {
      const { roadBearing: _, ...rest } = s;
      return rest;
    };
    const q = quote([
      unmeasured(station(10, { name: "På vegen" }, 10)),
      unmeasured(station(20, { name: "Sidevei" }, 30)),
    ]);
    expect(q.passages.map((p) => p.station.name)).toEqual(["På vegen"]);
  });

  it("2c. a ramp station 25 m beside the main road is not passed; on the ramp it is", () => {
    const q = quote([
      station(10, { name: "Påkjøring fra Sjølyst" }, 25),
      station(20, { name: "Avkjøring Lodalen" }, 5),
    ]);
    expect(q.passages.map((p) => p.station.name)).toEqual(["Avkjøring Lodalen"]);
  });

  it("3. passages come in driving order with passing times from the route's speed", () => {
    const q = quote([
      station(40, { name: "C" }),
      station(5, { name: "A" }),
      station(20, { name: "B" }),
    ]);
    expect(q.passages.map((p) => p.station.name)).toEqual(["A", "B", "C"]);
    expect(q.passages.map((p) => p.passing.time)).toEqual(["12:05", "12:20", "12:40"]);
    expect(q.arrival).toEqual({ date: TUESDAY, time: "13:00" });
  });

  it("4. a drive past midnight dates the passage the next day", () => {
    const q = quote([station(30)], trip({ time: "23:45" }));
    expect(q.passages[0]?.passing).toEqual({ date: "2026-12-02", time: "00:15" });
    expect(q.passages[0]?.dayOffset).toBe(1);
  });

  it("5. a one-way station charges northbound traffic only", () => {
    const north = station(10, { direction: "with", roadBearing: 0 });
    expect(quote([north]).passages).toHaveLength(1);
    const south = quoteTrip({ route: northRoute(60, "south"), stations: [north], trip: trip() });
    expect(south.passages).toHaveLength(0);
  });

  it("6. «against metering» flips it: southbound pays, northbound drives free", () => {
    const against = station(10, { direction: "against", roadBearing: 0 });
    expect(quote([against]).passages).toHaveLength(0);
    const south = quoteTrip({ route: northRoute(60, "south"), stations: [against], trip: trip() });
    expect(south.passages).toHaveLength(1);
  });

  it("7. a two-way station on a crossing road is not passed", () => {
    expect(quote([station(10, { roadBearing: 90 })]).passages).toHaveLength(0);
    expect(quote([station(10, { roadBearing: 180 })]).passages).toHaveLength(1);
  });

  it("8. one station per carriageway counts once", () => {
    const q = quote([
      station(10, { id: "nvdb-1", name: "Tunnelen" }, 12),
      station(10.02, { id: "nvdb-2", name: "Tunnelen" }, -12),
    ]);
    expect(q.passages).toHaveLength(1);
  });
});

describe("pricing, takstgruppe 1", () => {
  it("9. one station outside rush: 38 kr without, 30 kr with agreement", () => {
    const q = quote([station(10)]);
    const p = q.passages[0];
    expect(p?.withoutAgreement.kroner).toBe(38);
    expect(p?.withAgreement.kroner).toBe(30);
    expect(q.savings).toBe(8);
    expect(chips(p)).toEqual(["20 % brikkerabatt"]);
    expect(codes(p, "withoutAgreement")).toEqual(["BASE_TARIFF"]);
  });

  it("10. rounds each passage to whole kroner and adds the rounded amounts", () => {
    // 37 × 0.8 = 29.60 → 30; 38 × 0.8 = 30.40 → 30.
    const q = quote([station(10, { tariffs: { small: 37 } }), station(20)]);
    expect(q.passages.map((p) => p.withAgreement.exactOre)).toEqual([2960, 3040]);
    expect(q.passages.map((p) => p.withAgreement.kroner)).toEqual([30, 30]);
    expect(q.withAgreement.kroner).toBe(60);
    expect(q.withAgreement.rules.at(-1)?.code).toBe("ROUNDING");
  });

  it("11. rush hour on a weekday morning uses the rush tariff", () => {
    const q = quote([station(10, BERGEN_RUSH)], trip({ time: "07:00" }));
    const p = q.passages[0];
    expect(p?.withoutAgreement.kroner).toBe(70);
    expect(p?.withAgreement.kroner).toBe(56);
    expect(chips(p)).toEqual(["Rushtid", "20 % brikkerabatt"]);
  });

  it("12. the same time on a Saturday is not rush", () => {
    const q = quote([station(10, BERGEN_RUSH)], trip({ time: "07:00", date: SATURDAY }));
    expect(q.passages[0]?.withoutAgreement.kroner).toBe(38);
  });

  it("13. rush windows include their last minute (08:59) and end there (09:00)", () => {
    const at = (time: string) =>
      quote([station(0.5, BERGEN_RUSH)], trip({ time })).passages[0]?.withoutAgreement.kroner;
    // km 0.5 is passed 30 s after departure, which rounds to the same minute or the next.
    expect(at("08:58")).toBe(70);
    expect(at("09:00")).toBe(38);
  });

  it("14. electric with agreement pays half where NVDB has no zero-emission tariff", () => {
    const q = quote([station(10)], trip({ fuel: "el" }));
    const p = q.passages[0];
    expect(p?.withAgreement.kroner).toBe(19);
    expect(chips(p)).toEqual(["Elbil −50 %"]);
    expect(p?.withAgreement.rules.find((r) => r.code === "ZERO_EMISSION")?.assumption).toBe(true);
    // No 20 % on top of the zero-emission price.
    expect(codes(p, "withAgreement")).not.toContain("AGREEMENT_DISCOUNT");
  });

  it("15. electric without agreement pays the petrol/diesel price", () => {
    const p = quote([station(10)], trip({ fuel: "el" })).passages[0];
    expect(p?.withoutAgreement.kroner).toBe(38);
    expect(codes(p, "withoutAgreement")).toContain("ZERO_EMISSION_NEEDS_AGREEMENT");
  });

  it("16. NVDB's own zero-emission tariff wins over the assumed half price", () => {
    const s = station(10, { tariffs: { small: 25, smallZeroEmission: 14, large: 50 } });
    const p = quote([s], trip({ fuel: "el" })).passages[0];
    expect(p?.withAgreement.kroner).toBe(14);
    expect(codes(p, "withAgreement")).toContain("ZERO_EMISSION_TARIFF");
  });

  it("17. hydrogen is priced like electric; plug-in hybrid like petrol/diesel", () => {
    expect(quote([station(10)], trip({ fuel: "hydrogen" })).passages[0]?.withAgreement.kroner).toBe(
      19,
    );
    const hybrid = quote([station(10)], trip({ fuel: "hybrid" })).passages[0];
    expect(hybrid?.withAgreement.kroner).toBe(30);
    expect(codes(hybrid, "withAgreement")).toContain("HYBRID_AS_FOSSIL");
  });

  it("18. electric in rush pays half the rush tariff", () => {
    const p = quote([station(10, BERGEN_RUSH)], trip({ fuel: "el", time: "15:00" })).passages[0];
    expect(p?.withAgreement.kroner).toBe(35);
    expect(chips(p)).toEqual(["Rushtid", "Elbil −50 %"]);
  });
});

describe("pricing, takstgruppe 2", () => {
  it("19. plain words map to takstgruppe 1 and 2", () => {
    expect(takstgruppeFor("personbil")).toBe(1);
    expect(takstgruppeFor("varebil")).toBe(1);
    expect(takstgruppeFor("tung")).toBe(2);
  });

  it("20. a heavy vehicle pays the large-vehicle tariff and gets no tag discount", () => {
    const q = quote([station(10, BERGEN_RUSH)], trip({ vehicle: "tung", time: "07:10" }));
    const p = q.passages[0];
    expect(p?.withAgreement.kroner).toBe(154);
    expect(p?.withoutAgreement.kroner).toBe(154);
    expect(q.savings).toBe(0);
    expect(codes(p, "withAgreement")).toContain("NO_DISCOUNT_HEAVY");
  });

  it("21. a heavy electric vehicle pays full price (no data for its discount)", () => {
    const p = quote([station(10)], trip({ vehicle: "tung", fuel: "el" })).passages[0];
    expect(p?.withAgreement.kroner).toBe(88);
    expect(codes(p, "withAgreement")).toContain("ZERO_EMISSION_HEAVY");
  });

  it("22. a missing tariff is shown, left out of the total and flagged", () => {
    const q = quote(
      [station(10, { tariffs: { small: 30 } }), station(20)],
      trip({ vehicle: "tung" }),
    );
    expect(q.passages[0]?.withAgreement.kroner).toBeNull();
    expect(q.withAgreement.kroner).toBe(88);
    expect(q.incomplete).toBe(true);
  });
});

describe("timesregel", () => {
  const ring = { hourRule: { kind: "first", minutes: 60, group: "ring" } } as const;

  it("23. inside the window, the second passage in the project is free with agreement", () => {
    const q = quote([station(10, { ...ring, name: "Inn" }), station(30, { ...ring, name: "Ut" })]);
    const [first, second] = q.passages;
    expect(first?.withAgreement.kroner).toBe(30);
    expect(second?.withAgreement.kroner).toBe(0);
    expect(chips(second)).toEqual(["20 % brikkerabatt", "Timesregel: gratis"]);
    expect(second?.withAgreement.rules.at(-1)?.text).toContain("Inn kl. 12:10");
    expect(q.withAgreement.kroner).toBe(30);
  });

  it("24. without agreement both passages are paid, and the rule says why", () => {
    const q = quote([station(10, ring), station(30, ring)]);
    expect(q.withoutAgreement.kroner).toBe(76);
    expect(codes(q.passages[1], "withoutAgreement")).toContain("HOUR_RULE_NEEDS_AGREEMENT");
    expect(q.savings).toBe(46);
  });

  it("25. outside the window (75 minutes later) both passages are paid", () => {
    const q = quote([station(10, ring), station(85, ring)], trip(), 100);
    expect(q.passages.map((p) => p.withAgreement.kroner)).toEqual([30, 30]);
  });

  it("26. stations in different projects do not share a window", () => {
    const q = quote([
      station(10, ring),
      station(20, { hourRule: { kind: "first", minutes: 60, group: "annen" } }),
    ]);
    expect(q.passages.map((p) => p.withAgreement.kroner)).toEqual([30, 30]);
  });

  it("27. «dearest passage counts»: a dearer passage in the window costs the difference", () => {
    const max = { hourRule: { kind: "max", minutes: 60, group: "ring" } } as const;
    // 14:20 is before the afternoon rush (38 → 30); 14:40 is inside it (70 → 56).
    const q = quote(
      [station(10, { ...max, ...BERGEN_RUSH }), station(30, { ...max, ...BERGEN_RUSH })],
      trip({ time: "14:10" }),
    );
    const [first, second] = q.passages;
    expect(first?.withAgreement.kroner).toBe(30);
    expect(second?.withAgreement.kroner).toBe(26); // 56 − 30
    expect(chips(second)).toContain("Timesregel: mellomlegg");
    expect(q.withAgreement.kroner).toBe(56);
  });
});

describe("both prices", () => {
  it("28. always returns both totals and the rules behind each", () => {
    const q = quote([station(10, BERGEN_RUSH)], trip({ time: "07:30" }));
    expect(q.withoutAgreement.kroner).toBe(70);
    expect(q.withAgreement.kroner).toBe(56);
    expect(q.withAgreement.rules.map((r) => r.code)).toEqual([
      "BASE_TARIFF",
      "RUSH_HOUR",
      "AGREEMENT_DISCOUNT",
      "ROUNDING",
    ]);
    expect(q.withoutAgreement.rules.map((r) => r.code)).toEqual([
      "BASE_TARIFF",
      "RUSH_HOUR",
      "ROUNDING",
    ]);
    expect(q.departure.date).toBe(TUESDAY);
  });
});
