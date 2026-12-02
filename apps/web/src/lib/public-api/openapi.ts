import { LOCALES } from "@autopass/cms/languages";
import { API_BASE, API_VERSION, PROBLEM_TYPE_PREFIX, PUBLIC_API_PATHS } from "./http";
import { ROUTE_TASKS, ROUTING_NOTICE } from "./routing";
import { DEFAULT_TIME, FUELS, PLACE_IDS, TOLL_NOTICE, TOLL_STATIONS, VEHICLES } from "./toll";

// The OpenAPI 3.1 description of /api/v1, served at /api/v1/openapi.json (PLAN §3.9). Built from
// the same constants the handlers validate with, so the enums cannot drift from the code.

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
type Schema = { [key: string]: Json };

const ref = (name: string): Schema => ({ $ref: `#/components/schemas/${name}` });
const nullable = (type: string): Schema => ({ type: [type, "null"] });
const str: Schema = { type: "string" };
const strings: Schema = { type: "array", items: str };

const ID = "^[a-z0-9][a-z0-9-]*$";

function query(name: string, description: string, schema: Schema, required = false): Schema {
  return { name, in: "query", required, description, schema };
}

const langQuery = query(
  "lang",
  "Språk for tekstene. Mangler en tekst på språket, kommer bokmål (se `*Lang`-feltene).",
  { type: "string", enum: [...LOCALES], default: "nb" },
);

const problemResponses = (extra: Record<string, Schema> = {}): Schema => ({
  "400": {
    description:
      "Ugyldig forespørsel: ukjent, gjentatt, tom eller ugyldig parameter, eller en påkrevd som mangler.",
    content: { "application/problem+json": { schema: ref("Problem") } },
  },
  ...extra,
});

const contentUnavailable: Schema = {
  description: "Innholdet kunne ikke hentes fra innholdsløsningen.",
  content: { "application/problem+json": { schema: ref("Problem") } },
};

const jsonOk = (description: string, schema: Schema): Schema => ({
  description,
  headers: {
    "Access-Control-Allow-Origin": { schema: { type: "string", const: "*" } },
    "Cache-Control": { schema: str },
  },
  content: { "application/json": { schema } },
});

const SCHEMAS: Record<string, Schema> = {
  Problem: {
    type: "object",
    description: "Feil etter RFC 9457 (problem details).",
    required: ["type", "title", "status", "detail"],
    properties: {
      type: {
        type: "string",
        enum: ["invalid-parameter", "unsupported-route", "content-unavailable"].map(
          (t) => `${PROBLEM_TYPE_PREFIX}${t}`,
        ),
      },
      title: str,
      status: { type: "integer" },
      detail: str,
      instance: { type: "string", description: "Stien som ble spurt etter." },
      errors: {
        type: "array",
        description: "Én linje per parameter som er feil.",
        items: {
          type: "object",
          required: ["parameter", "detail"],
          properties: { parameter: str, detail: str },
        },
      },
      supportedRoutes: {
        type: "array",
        description: "Bare for unsupported-route: strekningene kalkulatoren har.",
        items: ref("RoutePair"),
      },
    },
  },
  RoutePair: {
    type: "object",
    required: ["from", "to"],
    properties: { from: str, to: str },
  },
  Task: {
    type: "object",
    required: ["id", "title", "titleLang", "description", "path", "routeTask", "icon"],
    properties: {
      id: { type: "string", pattern: ID },
      title: str,
      titleLang: { type: "string", description: "Språket tittelen er skrevet på." },
      description: nullable("string"),
      path: {
        type: ["string", "null"],
        description: "Oppgavens side på autopass.no, relativ til roten.",
      },
      routeTask: {
        type: ["string", "null"],
        enum: [...ROUTE_TASKS, null],
        description: "Verdi for `task` i /route når oppgaven er en veiviser.",
      },
      icon: nullable("string"),
    },
  },
  TaskList: {
    type: "object",
    required: ["lang", "tasks"],
    properties: { lang: str, tasks: { type: "array", items: ref("Task") } },
  },
  Handoff: {
    type: "object",
    required: ["purpose", "fritakType", "label", "url", "whatYouNeed"],
    properties: {
      purpose: {
        type: "string",
        enum: ["fritak", "faktura", "klage", "kontakt", "avtale", "registrering"],
      },
      fritakType: nullable("string"),
      label: nullable("string"),
      url: { type: "string", format: "uri" },
      whatYouNeed: strings,
    },
  },
  Actor: {
    type: "object",
    description:
      "Et bompengeselskap, en utsteder, Epass24 eller en myndighet. Bare selskapsopplysninger; API-et har ingen opplysninger om bilister.",
    required: [
      "id",
      "name",
      "kind",
      "url",
      "phone",
      "email",
      "openingHours",
      "note",
      "logo",
      "reviewedAt",
      "handoffs",
    ],
    properties: {
      id: { type: "string", pattern: ID },
      name: str,
      kind: { type: "string", enum: ["bps", "issuer", "epass24", "authority"] },
      url: nullable("string"),
      phone: nullable("string"),
      email: nullable("string"),
      openingHours: nullable("string"),
      note: nullable("string"),
      logo: {
        type: ["object", "null"],
        properties: { url: str, alt: nullable("string") },
      },
      reviewedAt: { type: ["string", "null"], format: "date" },
      handoffs: { type: "array", items: ref("Handoff") },
    },
  },
  ActorList: {
    type: "object",
    required: ["lang", "actors"],
    properties: { lang: str, actors: { type: "array", items: ref("Actor") } },
  },
  ActorSummary: {
    type: "object",
    required: ["id", "name", "kind", "url", "note", "agreementUrl", "supportsHeavyVehicles"],
    properties: {
      id: str,
      name: str,
      kind: nullable("string"),
      url: nullable("string"),
      note: nullable("string"),
      agreementUrl: nullable("string"),
      supportsHeavyVehicles: { type: "boolean" },
    },
  },
  RouteResult: {
    description:
      "Svaret fra rutingmotoren: et selskap (actor), et valg mellom utstedere (choose), et spørsmål til (ask) eller ingen (none).",
    oneOf: [
      {
        type: "object",
        required: ["kind", "reason", "handoff", "via", "actor", "action"],
        properties: {
          kind: { const: "actor" },
          reason: {
            type: "string",
            enum: [
              "bosted",
              "postcodeOverride",
              "invoiceSender",
              "agreementIssuer",
              "stationOwner",
              "foreignNoAgreement",
            ],
          },
          handoff: str,
          via: {
            type: ["object", "null"],
            properties: { postnummer: str, kommune: str, bomstasjon: str },
          },
          actor: ref("Actor"),
          action: {
            type: ["object", "null"],
            description: "Lenken kortet på nettstedet viser for denne oppgaven.",
            properties: {
              purpose: str,
              url: nullable("string"),
              label: nullable("string"),
              whatYouNeed: strings,
            },
          },
        },
      },
      {
        type: "object",
        required: ["kind", "reason", "handoff", "actors"],
        properties: {
          kind: { const: "choose" },
          reason: { type: "string", enum: ["chooseIssuer", "heavyVehicleTagRequired"] },
          handoff: str,
          actors: { type: "array", items: ref("ActorSummary") },
        },
      },
      {
        type: "object",
        required: ["kind", "question", "parameter", "options"],
        properties: {
          kind: { const: "ask" },
          question: str,
          parameter: {
            type: "string",
            description: "Parameteren svaret skal sendes i ved neste kall.",
          },
          options: {
            type: "array",
            description: "Tom for postnummer (fritt felt).",
            items: {
              type: "object",
              required: ["value", "label"],
              properties: { value: str, label: nullable("string") },
            },
          },
        },
      },
      {
        type: "object",
        required: ["kind", "reason"],
        properties: {
          kind: { const: "none" },
          reason: {
            type: "string",
            enum: [
              "svalbard",
              "invalidPostcode",
              "unknownPostcode",
              "poBox",
              "unmappedKommune",
              "unknownActor",
            ],
          },
        },
      },
    ],
  },
  Route: {
    type: "object",
    required: ["task", "lang", "answers", "heavyVehicle", "result", "notice"],
    properties: {
      task: { type: "string", enum: [...ROUTE_TASKS] },
      lang: str,
      answers: {
        type: "array",
        description:
          "Svarene motoren brukte, i rekkefølge. Parametere den ikke spurte om, er ikke med.",
        items: {
          type: "object",
          properties: { question: str, parameter: str, value: str },
        },
      },
      heavyVehicle: nullable("boolean"),
      result: ref("RouteResult"),
      notice: { type: "string", description: ROUTING_NOTICE },
    },
  },
  Rule: {
    type: "object",
    required: ["code", "text", "assumption"],
    properties: {
      code: str,
      text: { type: "string", description: "Forklaring på bokmål." },
      assumption: {
        type: "boolean",
        description: "Sann når regelen er vår antakelse og ikke data fra NVDB.",
      },
    },
  },
  Place: {
    type: "object",
    required: ["id", "name", "area"],
    properties: { id: { type: "string", enum: [...PLACE_IDS] }, name: str, area: str },
  },
  LocalDateTime: {
    type: "object",
    required: ["date", "time"],
    properties: { date: { type: "string", format: "date" }, time: str },
  },
  Scenario: {
    type: "object",
    required: ["kroner", "rules"],
    properties: { kroner: { type: "integer" }, rules: { type: "array", items: ref("Rule") } },
  },
  TollEstimate: {
    type: "object",
    required: [
      "from",
      "to",
      "vehicle",
      "fuel",
      "takstgruppe",
      "departure",
      "arrival",
      "distanceM",
      "durationMin",
      "currency",
      "withAgreement",
      "withoutAgreement",
      "savings",
      "incomplete",
      "passages",
      "assumptions",
      "source",
    ],
    properties: {
      from: ref("Place"),
      to: ref("Place"),
      vehicle: { type: "string", enum: [...VEHICLES] },
      fuel: { type: "string", enum: [...FUELS] },
      takstgruppe: { type: "integer", enum: [1, 2] },
      departure: ref("LocalDateTime"),
      arrival: ref("LocalDateTime"),
      distanceM: { type: "integer" },
      durationMin: { type: "integer" },
      currency: { const: "NOK" },
      withAgreement: ref("Scenario"),
      withoutAgreement: ref("Scenario"),
      savings: { type: "integer" },
      incomplete: { type: "boolean" },
      passages: {
        type: "array",
        items: {
          type: "object",
          properties: {
            station: {
              type: "object",
              properties: {
                id: str,
                name: str,
                project: str,
                operator: nullable("string"),
                position: {
                  type: "array",
                  description: "[lengdegrad, breddegrad], WGS 84.",
                  items: { type: "number" },
                  minItems: 2,
                  maxItems: 2,
                },
              },
            },
            passing: ref("LocalDateTime"),
            dayOffset: { type: "integer" },
            withAgreement: {
              type: "object",
              properties: {
                kroner: nullable("integer"),
                rules: { type: "array", items: ref("Rule") },
              },
            },
            withoutAgreement: {
              type: "object",
              properties: {
                kroner: nullable("integer"),
                rules: { type: "array", items: ref("Rule") },
              },
            },
          },
        },
      },
      assumptions: strings,
      source: {
        type: "object",
        description: `Kilde og lisens. NVDB-data skal alltid vises med navngivelsen: «${TOLL_STATIONS.attribution}».`,
        required: ["label", "notice", "stations", "routes"],
        properties: {
          label: { const: "Eksempeldata" },
          notice: { type: "string", description: TOLL_NOTICE },
          stations: {
            type: "object",
            properties: { source: str, licence: str, attribution: str, fetchedAt: str },
          },
          routes: {
            type: "object",
            properties: { label: str, source: str, licence: str, fetchedAt: str },
          },
        },
      },
    },
  },
};

const DESCRIPTION = [
  "Åpent, skrivebeskyttet API for autopass.no (K19). Bare GET, bare publisert innhold, JSON. Ingen informasjonskapsler, ingen nøkler, og ingen opplysninger om bilister.",
  "",
  "**Eksempeldata.** Prototypen bruker demodata for ruting (postnummer, kommuner og bomstasjoner) og ferdigberegnede eksempelruter i bompengekalkulatoren. Svarene viser dette i `notice` og `source`.",
  "",
  `**Lisens.** Takstene kommer fra NVDB under NLOD 2.0. Vis navngivelsen i \`source.stations.attribution\` der du viser dem: «${TOLL_STATIONS.attribution}».`,
  "",
  "**Tilgang.** Mens prototypen er privat, ligger API-et bak samme passord som nettstedet (Basic-autentisering). Det er ingen egen grense for antall kall i appen; i produksjon settes den i brannmuren foran.",
].join("\n");

/** The whole document. Paths are listed in PUBLIC_API_PATHS order. */
export function openApiDocument(): Schema {
  const paths: Record<string, Schema> = {
    [`${API_BASE}/tasks`]: {
      get: {
        operationId: "listTasks",
        summary: "Oppgavene på autopass.no",
        description:
          "Alle publiserte oppgaver, i redaksjonens rekkefølge, med lenke til oppgavens side. `routeTask` sier hvilke som kan besvares med /route.",
        parameters: [langQuery],
        responses: {
          "200": jsonOk("Oppgavene.", ref("TaskList")),
          ...problemResponses({ "503": contentUnavailable }),
        },
      },
    },
    [`${API_BASE}/actors`]: {
      get: {
        operationId: "listActors",
        summary: "Selskapene og hvor de tar imot henvendelser",
        description:
          "Bompengeselskap, utstedere og andre aktører med offentlig kontaktinformasjon og lenker per formål (overleveringer).",
        parameters: [langQuery],
        responses: {
          "200": jsonOk("Selskapene.", ref("ActorList")),
          ...problemResponses({ "503": contentUnavailable }),
        },
      },
    },
    [`${API_BASE}/route`]: {
      get: {
        operationId: "routeTask",
        summary: "Hvem kan hjelpe meg? (rutingmotoren)",
        description: `Samme motor som veiviserne på nettstedet (resolveActor). Send oppgaven og svarene du har; mangler et svar, kommer \`kind: "ask"\` med parameteren og alternativene. Parameternavnene er de samme som i veiviserens adresse. ${ROUTING_NOTICE}`,
        parameters: [
          query("task", "Oppgaven.", { type: "string", enum: [...ROUTE_TASKS] }, true),
          langQuery,
          query("postnummer", "Postnummer, fire sifre.", { type: "string", pattern: "^\\d{4}$" }),
          query("kommune", "Kommunenummer, fire sifre, når postnummeret dekker flere kommuner.", {
            type: "string",
            pattern: "^\\d{4}$",
          }),
          query("avsender", "Hvem fakturaen kom fra (selskaps-id), eller `vet-ikke`.", {
            type: "string",
            pattern: ID,
          }),
          query("avtale", "Har bilisten brikke og avtale?", {
            type: "string",
            enum: ["ja", "nei", "vet-ikke"],
          }),
          query("utsteder", "Utstederen avtalen er med (selskaps-id).", {
            type: "string",
            pattern: ID,
          }),
          query("bomstasjon", "Bomstasjon eller bompengeprosjekt (id).", {
            type: "string",
            pattern: ID,
          }),
          query("fritak", "Fritakstype (id), eller `vet-ikke`.", { type: "string", pattern: ID }),
          query("kjoretoy", "Norsk eller utenlandsk kjøretøy.", {
            type: "string",
            enum: ["norsk", "utenlandsk"],
          }),
          query("tung", "Tungt kjøretøy over 3,5 tonn (filtrerer utstedere).", {
            type: "string",
            enum: ["ja", "nei"],
          }),
        ],
        responses: {
          "200": jsonOk("Svaret fra motoren.", ref("Route")),
          ...problemResponses({ "503": contentUnavailable }),
        },
      },
    },
    [`${API_BASE}/toll-estimate`]: {
      get: {
        operationId: "estimateToll",
        summary: "Bompengeestimat for en eksempelrute",
        description: `Kalkulatorens motor på kalkulatorens data, med og uten avtale. Bare strekningene i eksempelrutene støttes; andre gir 400 med \`supportedRoutes\`. Ingen eksisterende bompenge-API brukes. ${TOLL_NOTICE}`,
        parameters: [
          query("fra", "Startsted (id).", { type: "string", enum: [...PLACE_IDS] }, true),
          query("til", "Mål (id).", { type: "string", enum: [...PLACE_IDS] }, true),
          query("dato", "Avreisedato, ÅÅÅÅ-MM-DD. Standard: i dag (norsk tid).", {
            type: "string",
            format: "date",
          }),
          query("tid", "Avreisetid, TT:MM.", {
            type: "string",
            pattern: "^([01]\\d|2[0-3]):[0-5]\\d$",
            default: DEFAULT_TIME,
          }),
          query("kjoretoy", "Kjøretøy.", {
            type: "string",
            enum: [...VEHICLES],
            default: "personbil",
          }),
          query("drivstoff", "Drivstoff. `hybrid` er ladbar hybrid.", {
            type: "string",
            enum: [...FUELS],
            default: "fossil",
          }),
        ],
        responses: {
          "200": jsonOk("Estimatet.", ref("TollEstimate")),
          ...problemResponses(),
        },
      },
    },
    [`${API_BASE}/openapi.json`]: {
      get: {
        operationId: "openApi",
        summary: "Denne beskrivelsen",
        responses: {
          "200": {
            description: "OpenAPI 3.1-dokumentet.",
            content: { "application/json": { schema: { type: "object" } } },
          },
        },
      },
    },
  };

  // Every path the handlers serve, in their order; a unit test keeps the two lists equal.
  const ordered: Record<string, Schema> = {};
  for (const path of PUBLIC_API_PATHS) {
    const item = paths[path];
    if (item) ordered[path] = item;
  }

  return {
    openapi: "3.1.0",
    info: {
      title: "autopass.no API",
      version: API_VERSION,
      summary: "Åpent, skrivebeskyttet API for oppgaver, selskaper, ruting og bompengeestimat.",
      description: DESCRIPTION,
    },
    servers: [{ url: "/" }],
    paths: ordered,
    components: { schemas: SCHEMAS },
  };
}
