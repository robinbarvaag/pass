import { type RoutingData, routingDataSchema } from "../../src/routing";

// Eksempeldata: illustrative mapping only, not the client's postcode list.
export const sample: RoutingData = routingDataSchema.parse({
  actors: {
    fjellinjen: { kind: "bps", name: "Fjellinjen" },
    vegfinans: { kind: "bps", name: "Vegfinans" },
    ferde: { kind: "bps", name: "Ferde" },
    vegamot: { kind: "bps", name: "Vegamot" },
    bpsnord: { kind: "bps", name: "Bompengeselskap Nord" },
    flyt: { kind: "issuer", name: "Flyt" },
    skyttelpass: { kind: "issuer", name: "SkyttelPASS", supportsHeavyVehicles: true },
    brobizz: { kind: "issuer", name: "BroBizz", supportsHeavyVehicles: true },
    epass24: { kind: "epass24", name: "Epass24" },
  },
  kommuner: {
    "0301": { name: "Oslo", bps: "fjellinjen" },
    "3201": { name: "Bærum", bps: "vegfinans" },
    "3203": { name: "Asker", bps: "vegfinans" },
    "3232": { name: "Nittedal", bps: "vegfinans" },
    "4601": { name: "Bergen", bps: "ferde" },
    "5001": { name: "Trondheim", bps: "vegamot" },
    "1804": { name: "Bodø", bps: "bpsnord" },
  },
  postcodes: {
    "0150": { place: "Oslo", category: "G", kommuner: ["0301"] },
    "0101": { place: "Oslo", category: "P", kommuner: ["0301"] },
    "0024": { place: "Oslo", category: "S", kommuner: ["0301"] },
    "1337": { place: "Sandvika", category: "G", kommuner: ["3201"] },
    "1383": { place: "Asker", category: "B", kommuner: ["3203"] },
    "1390": { place: "Vollen", category: "G", kommuner: ["3203", "3201"] },
    "1480": { place: "Slattum", category: "G", kommuner: ["3232", "0301"] },
    "5003": { place: "Bergen", category: "G", kommuner: ["4601"] },
    "5020": { place: "Bergen", category: "F", kommuner: ["4601"] },
    "7010": { place: "Trondheim", category: "G", kommuner: ["5001"] },
    "8006": { place: "Bodø", category: "G", kommuner: ["1804"] },
  },
  postcodeOverrides: { "1337": "fjellinjen" },
  stations: {
    "oslo-ring1-01": { name: "Ring 1 Frognerstranda", owner: "fjellinjen" },
    "bergen-nord-12": { name: "Bergen nord", owner: "ferde" },
    "e6-ranheim": { name: "E6 Ranheim", owner: "vegamot" },
  },
  fritakTypes: {
    forflytningshemmet: { basis: "bosted" },
    buss: { basis: "prosjekt" },
    landbruk: { basis: "prosjekt" },
  },
});
