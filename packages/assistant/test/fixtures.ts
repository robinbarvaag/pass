import demo from "@autopass/core/fixtures/demo-routing.json";
import { type RoutingData, routingDataSchema } from "@autopass/core/routing";
import type { KnowledgeDoc } from "../src/retrieval";
import type { AssistantPorts } from "../src/tools";

export const ROUTING: RoutingData = routingDataSchema.parse(demo);

export const CORPUS: KnowledgeDoc[] = [
  {
    id: "task-faktura",
    kind: "task",
    title: "Jeg har fått en faktura",
    url: "/faktura",
    lang: "nb",
    synonyms: ["regning", "bompengefaktura"],
    summary: "Finn ut hvem som sendte den, og hva du kan gjøre.",
  },
  {
    id: "page-betaling",
    kind: "page",
    title: "Betaling",
    url: "/betaling",
    lang: "nb",
    summary: "Slik betaler du bompenger.",
    headings: ["Med brikke og avtale", "Uten avtale"],
    text: "Med brukeravtale og brikke får du faktura tilsendt fra det utstederselskapet som du har inngått avtale med.\n\nUten avtale får du faktura fra bompengeselskapet som eier bomstasjonen. Fjellinjen sender faktura for Oslo. Kundeservice: 22 07 30 00.",
  },
  {
    id: "page-brikke",
    kind: "page",
    title: "Rabatt med brikke",
    url: "/rabatt-med-brikke",
    lang: "nb",
    summary: "Med brikke og avtale får du rabatt.",
    text: "Personbiler med brikke og avtale får 20 prosent rabatt i alle bomstasjoner merket med AutoPASS.",
  },
  {
    id: "page-fritak",
    kind: "page",
    title: "Fritak",
    url: "/fritak",
    lang: "nb",
    text: "Forflytningshemmede kan søke fritak for bompenger hos bompengeselskapet der de bor.",
  },
];

export function fakePorts(overrides: Partial<AssistantPorts> = {}): AssistantPorts {
  return {
    routing: ROUTING,
    async actor(actorId) {
      const actor = ROUTING.actors[actorId];
      if (!actor) return null;
      return {
        actorId,
        name: actor.name,
        color: actorId,
        website: `https://www.${actorId}.no`,
        phone: "22 07 30 00",
        handoff: { url: `https://www.${actorId}.no/faktura` },
      };
    },
    flowHref(task, prefill) {
      const q = new URLSearchParams(prefill as Record<string, string>).toString();
      return `/${task}${q ? `?${q}` : ""}`;
    },
    flowTitle: (task) => `Veiviser ${task}`,
    calculatorHref: (q) => `/bompengekalkulator?fra=${q.from}&til=${q.to}#resultat`,
    today: () => "2026-12-02",
    ...overrides,
  };
}
