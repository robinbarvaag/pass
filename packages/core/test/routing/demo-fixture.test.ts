import { describe, expect, it } from "vitest";
import demo from "../../fixtures/demo-routing.json" with { type: "json" };
import { resolveActor, routingDataSchema } from "../../src/routing";

const data = routingDataSchema.parse(demo);
const bps = (postcode: string) => {
  const r = resolveActor({ task: "finn-bps", postcode }, data);
  return r.kind === "actor" ? r.actor : r;
};

describe("demo-routing.json (generated from Bring)", () => {
  it("covers every kommune with a BPS", () => {
    expect(Object.keys(data.kommuner)).toHaveLength(357);
  });

  it.each([
    ["0150", "fjellinjen"],
    ["1337", "vegfinans"],
    ["2317", "vegfinans"],
    ["4006", "ferde"],
    ["5003", "ferde"],
    ["4610", "ferde"],
    ["6002", "vegamot"],
    ["7010", "vegamot"],
    ["8006", "bpsnord"],
    ["9008", "bpsnord"],
    ["9600", "bpsnord"],
  ])("%s → %s", (postcode, expected) => {
    expect(bps(postcode)).toBe(expected);
  });

  it("treats Oslo postbox numbers as postbox", () => {
    expect(bps("0001")).toEqual({ kind: "none", reason: "poBox" });
  });

  it("routes Svalbard to its own outcome", () => {
    expect(bps("9170")).toEqual({ kind: "none", reason: "svalbard" });
  });

  it("offers at least one issuer for heavy vehicles, as the seed marks SkyttelPASS", () => {
    const r = resolveActor({ task: "brikke", heavyVehicle: true }, data);
    expect(r).toMatchObject({ kind: "choose", reason: "heavyVehicleTagRequired" });
    expect(r.kind === "choose" ? r.actors : []).toEqual(["skyttelpass"]);
  });
});
