import type { ACTOR_BY_ID_QUERY_RESULT, SEARCH_QUERY_RESULT } from "@autopass/cms/types";
import type { RoutingData } from "@autopass/core/routing";
import { NLOD_ATTRIBUTION, quoteTrip } from "@autopass/toll-engine";
import { describe, expect, it } from "vitest";
import type { FlowContent } from "@/flows/routing-data";
import { HEAVY_PARAM, PARAM } from "@/flows/state";
import { shapeActor, shapeTasks } from "@/lib/public-api/content";
import {
  CORS_HEADERS,
  jsonResponse,
  preflightResponse,
  problemBody,
  problemResponse,
} from "@/lib/public-api/http";
import {
  answersOf,
  ROUTE_PARAMS,
  readRouteQuery,
  runRoute,
  shapeRoute,
} from "@/lib/public-api/routing";
import { checkToll, readTollQuery, shapeQuote, TOLL_STATIONS } from "@/lib/public-api/toll";
import { langParam, MAX_VALUE_LENGTH, oneOf, readQuery } from "@/lib/public-api/validate";

const q = (s: string) => new URLSearchParams(s);

describe("readQuery", () => {
  const spec = {
    lang: langParam,
    color: { check: oneOf(["red", "blue"]), required: true },
  };

  it("accepts known parameters and fills in fallbacks", () => {
    expect(readQuery(q("color=red"), spec)).toEqual({
      ok: true,
      values: { color: "red", lang: "nb" },
    });
    expect(readQuery(q("color=%20blue%20&lang=pl"), spec)).toEqual({
      ok: true,
      values: { color: "blue", lang: "pl" },
    });
  });

  it("reports unknown, repeated, empty, missing, too long and invalid parameters", () => {
    const result = readQuery(q("colour=red&lang=en&lang=de"), spec);
    expect(result).toEqual({
      ok: false,
      errors: [
        { parameter: "colour", detail: "Ukjent parameter." },
        { parameter: "lang", detail: "Parameteren er oppgitt mer enn én gang." },
        { parameter: "color", detail: "Parameteren mangler." },
      ],
    });
    const more = readQuery(q(`color=&lang=${"x".repeat(MAX_VALUE_LENGTH + 1)}`), spec);
    expect(more.ok).toBe(false);
    if (!more.ok) {
      expect(more.errors.map((e) => e.parameter)).toEqual(["lang", "color"]);
      expect(more.errors[1]?.detail).toBe("Parameteren har ingen verdi.");
    }
    const bad = readQuery(q("color=green&lang=sv"), spec);
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.errors).toEqual([
        { parameter: "lang", detail: "Ukjent språk. Gyldige verdier: nb, en, es, de, pl." },
        { parameter: "color", detail: "Ugyldig verdi. Gyldige verdier: red, blue." },
      ]);
    }
  });
});

describe("http helpers", () => {
  it("sends JSON with open CORS and no credentials", async () => {
    const res = jsonResponse({ a: 1 });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/json; charset=utf-8");
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect(res.headers.get("access-control-allow-credentials")).toBeNull();
    expect(res.headers.get("set-cookie")).toBeNull();
    expect(await res.json()).toEqual({ a: 1 });
    expect(CORS_HEADERS["access-control-allow-methods"]).toBe("GET, HEAD, OPTIONS");
  });

  it("answers errors as RFC 9457 problem details", async () => {
    const errors = [{ parameter: "task", detail: "Parameteren mangler." }];
    expect(problemBody("invalid-parameter", "/api/v1/route", { errors })).toEqual({
      type: "urn:autopass:problem:invalid-parameter",
      title: "Ugyldig forespørsel",
      status: 400,
      detail: "Én eller flere parametere mangler eller er ugyldige. Se errors.",
      instance: "/api/v1/route",
      errors,
    });
    const res = problemResponse("content-unavailable", "/api/v1/tasks");
    expect(res.status).toBe(503);
    expect(res.headers.get("content-type")).toBe("application/problem+json; charset=utf-8");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect((await res.json()).type).toBe("urn:autopass:problem:content-unavailable");
  });

  it("answers a CORS preflight without a body", () => {
    const res = preflightResponse();
    expect(res.status).toBe(204);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
  });
});

describe("shapeTasks", () => {
  const data = {
    tasks: [
      {
        _id: "task-finn-bps",
        icon: "map-pin",
        engineTask: "finn-bps",
        title: "Find your toll company",
        titleLang: "en",
        description: "Enter your postcode.",
        intro: null,
        synonyms: ["bomselskap"],
        slug: "find-toll-company",
        language: "en",
      },
      {
        _id: "task-eierskifte",
        icon: null,
        engineTask: null,
        title: "Kjøpt eller solgt bil",
        titleLang: "nb",
        description: null,
        intro: null,
        synonyms: null,
        slug: "eierskifte",
        language: "nb",
      },
      {
        _id: "task-untitled",
        icon: null,
        engineTask: null,
        title: null,
        titleLang: "nb",
        description: null,
        intro: null,
        synonyms: null,
        slug: null,
        language: "nb",
      },
    ],
    pages: [],
    rules: [],
    fritakTypes: [],
  } as unknown as SEARCH_QUERY_RESULT;

  it("keeps the public fields, builds site paths and drops untitled tasks", () => {
    expect(shapeTasks(data, "en")).toEqual([
      {
        id: "finn-bps",
        title: "Find your toll company",
        titleLang: "en",
        description: "Enter your postcode.",
        path: "/en/find-toll-company",
        routeTask: "finn-bps",
        icon: "map-pin",
      },
      {
        id: "eierskifte",
        title: "Kjøpt eller solgt bil",
        titleLang: "nb",
        description: null,
        // The task has no English slug, so the link goes to the nb page at the root.
        path: "/eierskifte",
        routeTask: null,
        icon: null,
      },
    ]);
  });

  it("returns an empty list without content", () => {
    expect(shapeTasks(null, "nb")).toEqual([]);
  });
});

const ferdeDoc = {
  _id: "actor-ferde",
  actorId: "ferde",
  name: "Ferde",
  kind: "bps",
  colorKey: "ferde",
  url: "https://ferde.no/",
  phone: "+47 51 00 00 00",
  email: null,
  reviewedAt: "2026-12-01",
  note: null,
  openingHours: "08–15",
  logo: { alt: "Ferde", url: "https://cdn.sanity.io/x.png" },
  handoffs: [
    {
      _key: "a",
      purpose: "kontakt",
      fritakId: null,
      label: null,
      url: "https://ferde.no/kontakt",
      whatYouNeed: null,
    },
    {
      _key: "b",
      purpose: "fritak",
      fritakId: "forflytningshemmet",
      label: "Søk fritak hos Ferde",
      url: "https://ferde.no/fritak",
      whatYouNeed: [
        { _key: "1", text: "Parkeringstillatelse" },
        { _key: "2", text: null },
      ],
    },
    {
      _key: "c",
      purpose: "klage",
      fritakId: null,
      label: null,
      url: null,
      whatYouNeed: null,
    },
  ],
} satisfies NonNullable<ACTOR_BY_ID_QUERY_RESULT>;

describe("shapeActor", () => {
  it("keeps public company details and handoffs with a link, without Sanity internals", () => {
    const actor = shapeActor(ferdeDoc);
    expect(actor).toEqual({
      id: "ferde",
      name: "Ferde",
      kind: "bps",
      url: "https://ferde.no/",
      phone: "+47 51 00 00 00",
      email: null,
      openingHours: "08–15",
      note: null,
      logo: { url: "https://cdn.sanity.io/x.png", alt: "Ferde" },
      reviewedAt: "2026-12-01",
      handoffs: [
        {
          purpose: "kontakt",
          fritakType: null,
          label: null,
          url: "https://ferde.no/kontakt",
          whatYouNeed: [],
        },
        {
          purpose: "fritak",
          fritakType: "forflytningshemmet",
          label: "Søk fritak hos Ferde",
          url: "https://ferde.no/fritak",
          whatYouNeed: ["Parkeringstillatelse"],
        },
      ],
    });
    expect(JSON.stringify(actor)).not.toContain("actor-ferde");
    expect(JSON.stringify(actor)).not.toContain("colorKey");
  });

  it("returns null for a document without id, name or kind", () => {
    expect(shapeActor(null)).toBeNull();
    expect(shapeActor({ ...ferdeDoc, actorId: null })).toBeNull();
  });
});

// A small world, as in state.test.ts.
const data: RoutingData = {
  actors: {
    fjellinjen: { kind: "bps", name: "Fjellinjen" },
    ferde: { kind: "bps", name: "Ferde" },
    flyt: { kind: "issuer", name: "Flyt" },
    tunge: { kind: "issuer", name: "Tunge AS", supportsHeavyVehicles: true },
    epass24: { kind: "epass24", name: "Epass24" },
  },
  kommuner: {
    "0301": { name: "Oslo", bps: "fjellinjen" },
    "4601": { name: "Bergen", bps: "ferde" },
  },
  postcodes: {
    "0150": { place: "Oslo", category: "G", kommuner: ["0301"] },
    "5003": { place: "Bergen", category: "G", kommuner: ["4601"] },
    "1234": { place: "Delt", category: "G", kommuner: ["0301", "4601"] },
    "0101": { place: "Oslo", category: "P", kommuner: ["0301"] },
  },
  postcodeOverrides: {},
  stations: { "bomring-oslo": { name: "Bomring Oslo", owner: "fjellinjen" } },
  fritakTypes: { forflytningshemmet: { basis: "bosted" } },
};

const content = {
  actors: [],
  fritakTypes: [
    {
      fritakId: "forflytningshemmet",
      basis: "bosted",
      title: "Forflytningshemmet",
      description: null,
      projects: null,
    },
  ],
  tasks: [],
} as unknown as FlowContent;

function route(query: string) {
  const read = readRouteQuery(q(query));
  if (!read.ok) throw new Error(JSON.stringify(read.errors));
  const task = read.values.task as Parameters<typeof runRoute>[0];
  return runRoute(task, answersOf(read.values), data, content);
}

describe("route parameters", () => {
  it("use the wizard's own names, so a site URL and an API call match", () => {
    const answers = Object.keys(ROUTE_PARAMS).filter((k) => k !== "task" && k !== "lang");
    expect(answers.sort()).toEqual([...Object.values(PARAM), HEAVY_PARAM].sort());
  });

  it("reject a missing or unknown task and a malformed postcode before the engine runs", () => {
    const read = readRouteQuery(q("postnummer=12a4"));
    expect(read.ok).toBe(false);
    if (!read.ok) {
      expect(read.errors).toEqual([
        { parameter: "task", detail: "Parameteren mangler." },
        { parameter: "postnummer", detail: "Postnummeret må ha fire sifre." },
      ]);
    }
    expect(readRouteQuery(q("task=betal")).ok).toBe(false);
    expect(readRouteQuery(q("task=kontakt&avtale=kanskje")).ok).toBe(false);
  });
});

describe("runRoute and shapeRoute", () => {
  it("routes on residence and returns the company with the card's handoff", () => {
    const run = route("task=fritak&fritak=forflytningshemmet&postnummer=5003");
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    const body = shapeRoute(run.walk, "nb", data, content, shapeActor(ferdeDoc));
    expect(body.answers).toEqual([
      { question: "fritakType", parameter: "fritak", value: "forflytningshemmet" },
      { question: "postcode", parameter: "postnummer", value: "5003" },
    ]);
    expect(body.result).toMatchObject({
      kind: "actor",
      reason: "bosted",
      handoff: "fritak",
      via: { postnummer: "5003", kommune: "4601" },
      actor: { id: "ferde", name: "Ferde" },
      action: {
        purpose: "fritak",
        url: "https://ferde.no/fritak",
        label: "Søk fritak hos Ferde",
        whatYouNeed: ["Parkeringstillatelse"],
      },
    });
    expect(body.notice).toMatch(/^Eksempeldata/);
  });

  it("falls back to the contact link for a journey the company has no link for", () => {
    const run = route("task=finn-bps&postnummer=5003");
    if (!run.ok) throw new Error("expected ok");
    const body = shapeRoute(run.walk, "nb", data, content, shapeActor(ferdeDoc));
    expect(body.result).toMatchObject({
      kind: "actor",
      action: { purpose: "kontakt", url: "https://ferde.no/kontakt", whatYouNeed: [] },
    });
  });

  it("gives id, name and kind when the company has no document", () => {
    const run = route("task=finn-bps&postnummer=0150");
    if (!run.ok) throw new Error("expected ok");
    const body = shapeRoute(run.walk, "en", data, content, null);
    expect(body.lang).toBe("en");
    expect(body.result).toMatchObject({
      kind: "actor",
      actor: { id: "fjellinjen", name: "Fjellinjen", kind: "bps", handoffs: [] },
      action: { purpose: "kontakt", url: null },
    });
  });

  it("asks the next question with the parameter and labelled options", () => {
    const first = route("task=fritak");
    if (!first.ok) throw new Error("expected ok");
    expect(shapeRoute(first.walk, "nb", data, content, null).result).toEqual({
      kind: "ask",
      question: "fritakType",
      parameter: "fritak",
      options: [
        { value: "forflytningshemmet", label: "Forflytningshemmet" },
        { value: "vet-ikke", label: null },
      ],
    });
    const split = route("task=finn-bps&postnummer=1234");
    if (!split.ok) throw new Error("expected ok");
    expect(shapeRoute(split.walk, "nb", data, content, null).result).toEqual({
      kind: "ask",
      question: "kommune",
      parameter: "kommune",
      options: [
        { value: "0301", label: "Oslo" },
        { value: "4601", label: "Bergen" },
      ],
    });
    const agreement = route("task=kontakt");
    if (!agreement.ok) throw new Error("expected ok");
    expect(shapeRoute(agreement.walk, "nb", data, content, null).result).toMatchObject({
      kind: "ask",
      parameter: "avtale",
      options: [
        { value: "ja", label: null },
        { value: "nei", label: null },
        { value: "vet-ikke", label: null },
      ],
    });
  });

  it("lists issuers to choose from, filtered for heavy vehicles", () => {
    const run = route("task=brikke&tung=ja");
    if (!run.ok) throw new Error("expected ok");
    const body = shapeRoute(run.walk, "nb", data, content, null);
    expect(body.heavyVehicle).toBe(true);
    expect(body.result).toMatchObject({
      kind: "choose",
      reason: "heavyVehicleTagRequired",
      actors: [{ id: "tunge", name: "Tunge AS" }],
    });
  });

  it("answers «none» for a PO box, which is a valid question with no company", () => {
    const run = route("task=finn-bps&postnummer=0101");
    if (!run.ok) throw new Error("expected ok");
    expect(shapeRoute(run.walk, "nb", data, content, null).result).toEqual({
      kind: "none",
      reason: "poBox",
    });
  });

  it("rejects an answer the engine does not accept, naming the valid values", () => {
    expect(route("task=kontakt&avtale=ja&utsteder=ferde")).toEqual({
      ok: false,
      errors: [
        {
          parameter: "utsteder",
          detail: "Verdien ble ikke godtatt. Gyldige verdier: flyt, tunge.",
        },
      ],
    });
  });
});

describe("toll estimate", () => {
  it("validates places, date, time, vehicle and fuel", () => {
    const read = readTollQuery(q("fra=narnia&dato=2026-02-30&tid=25:00&kjoretoy=sykkel"));
    expect(read.ok).toBe(false);
    if (!read.ok) {
      expect(read.errors.map((e) => e.parameter)).toEqual([
        "fra",
        "til",
        "dato",
        "tid",
        "kjoretoy",
      ]);
    }
  });

  it("fills in defaults and rejects the same place twice", () => {
    const read = readTollQuery(q("fra=bergen-lufthavn&til=bergen-sentrum"));
    if (!read.ok) throw new Error("expected ok");
    const checked = checkToll(read.values, "2026-12-07");
    expect(checked).toMatchObject({
      ok: true,
      request: {
        from: "bergen-lufthavn",
        to: "bergen-sentrum",
        date: "2026-12-07",
        time: "07:30",
        vehicle: "personbil",
        fuel: "fossil",
      },
    });
    expect(checkToll({ fra: "hamar", til: "hamar" }, "2026-12-07")).toMatchObject({
      ok: false,
      kind: "invalid",
      errors: [{ parameter: "til" }],
    });
  });

  it("lists the supported routes for a pair without one", () => {
    const checked = checkToll({ fra: "bergen-sentrum", til: "oslo-sentrum" }, "2026-12-07");
    expect(checked.ok).toBe(false);
    if (!checked.ok && checked.kind === "unsupported") {
      expect(checked.supportedRoutes).toContainEqual({
        from: "bergen-lufthavn",
        to: "bergen-sentrum",
      });
    } else {
      throw new Error("expected unsupported");
    }
  });

  it("shapes a quote with both scenarios, the sample-data label and the NVDB attribution", () => {
    const checked = checkToll(
      { fra: "bergen-lufthavn", til: "bergen-sentrum", dato: "2026-12-07", tid: "07:45" },
      "2026-12-01",
    );
    if (!checked.ok) throw new Error("expected ok");
    const { request, route } = checked;
    const quote = quoteTrip({
      route,
      stations: TOLL_STATIONS.stations,
      trip: {
        departure: { date: request.date, time: request.time },
        vehicle: request.vehicle,
        fuel: request.fuel,
      },
    });
    const body = shapeQuote(request, quote);
    expect(body.currency).toBe("NOK");
    expect(body.from).toEqual({
      id: "bergen-lufthavn",
      name: "Bergen lufthavn Flesland",
      area: "Vestland",
    });
    expect(body.passages.length).toBeGreaterThan(0);
    expect(body.withoutAgreement.kroner).toBeGreaterThanOrEqual(body.withAgreement.kroner);
    expect(body.savings).toBe(body.withoutAgreement.kroner - body.withAgreement.kroner);
    expect(body.source.label).toBe("Eksempeldata");
    expect(body.source.stations.attribution).toBe(NLOD_ATTRIBUTION);
    expect(body.source.routes.label).toMatch(/^Eksempeldata/);
    // Internals stay inside: no øre before rounding, rule parameters or route geometry.
    const text = JSON.stringify(body);
    expect(text).not.toContain("exactOre");
    expect(text).not.toContain("params");
    expect(text).not.toContain("coordinates");
  });
});
