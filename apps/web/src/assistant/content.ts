import "server-only";
import type { AssistantPorts, FlowPrefill, KnowledgeDoc } from "@autopass/assistant";
import { cachedSanity, PUBLISHED } from "@autopass/cms/live";
import { ACTORS_QUERY, FLOW_QUERY, SEARCH_QUERY } from "@autopass/cms/queries";
import type { Question, TaskId } from "@autopass/core/routing";
import { bpsCompanies } from "@autopass/ui";
import { stegaClean } from "next-sanity";
import { type SEARCH_QUERY_RESULT, visiblePages } from "@/app/(site)/[locale]/sok/results";
import { calcHref, defaultDeparture } from "@/calculator/params";
import { loadActor } from "@/flows/outcome";
import { routingDataFor } from "@/flows/routing-data";
import { hrefWith, PARAM, toParamValue, UNKNOWN } from "@/flows/state";
import { localePath } from "@/lib/i18n";
import { hrefFor } from "@/lib/links";

// What the assistant may know and do, for one locale: our published Sanity content (the same
// documents «Søk eller spør» ranks) and the site's own URL rules for wizards and the calculator.
// Read through the shared cache, keyed on the locale only: no question ever reaches Sanity.

const clean = (value: unknown): string | undefined => {
  const v = stegaClean(value);
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
};
const cleanAll = (values: readonly (string | null)[] | null | undefined): string[] =>
  (values ?? []).flatMap((v) => clean(v) ?? []);

function corpusOf(data: SEARCH_QUERY_RESULT, actors: ActorRow[], locale: string): KnowledgeDoc[] {
  const docs: KnowledgeDoc[] = [];
  const taskHref = new Map<string, string>();

  for (const task of data.tasks) {
    const url = hrefFor({ slug: task.slug, language: task.language });
    const title = clean(task.title);
    if (!url || !title) continue;
    taskHref.set(task._id, url);
    const intro = clean(task.intro);
    docs.push({
      id: task._id,
      kind: "task",
      title,
      url,
      lang: clean(task.titleLang) ?? "nb",
      synonyms: cleanAll(task.synonyms).flatMap((s) => s.split(/\r?\n/).filter(Boolean)),
      ...(clean(task.description) ? { summary: clean(task.description) } : {}),
      ...(intro ? { text: intro } : {}),
    });
  }

  const pages = visiblePages(data, locale);
  const pageUrl = new Map<string, string>();
  for (const page of pages) {
    const url = hrefFor({ slug: page.slug, language: page.language });
    const title = clean(page.title);
    if (!url || !title) continue;
    pageUrl.set(page._id, url);
    for (const id of cleanAll(page.translations)) if (!pageUrl.has(id)) pageUrl.set(id, url);
    const language = clean(page.language) ?? "nb";
    const lead = clean(page.lead);
    docs.push({
      id: page._id,
      kind: "page",
      title,
      url,
      // A nb page may be written in nynorsk (målform).
      lang: language === "nb" ? (clean(page.textLang) ?? "nb") : language,
      headings: [...cleanAll(page.headings), ...cleanAll(page.questions)],
      ...(lead ? { summary: lead } : {}),
      ...(clean(page.text) ? { text: clean(page.text) } : {}),
    });
  }

  for (const rule of data.rules) {
    const title = clean(rule.title);
    const source = clean(rule.sourcePage);
    const url =
      (source ? pageUrl.get(source) : undefined) ??
      cleanAll(rule.taskIds)
        .map((id) => taskHref.get(id))
        .find(Boolean);
    if (!title || !url) continue;
    docs.push({
      id: rule._id,
      kind: "rule",
      title,
      url,
      lang: clean(rule.titleLang) ?? "nb",
      ...(clean(rule.text) ? { text: clean(rule.text) } : {}),
    });
  }

  const fritakTask = data.tasks.find((t) => clean(t.engineTask) === "fritak");
  const fritakHref = fritakTask
    ? hrefFor({ slug: fritakTask.slug, language: fritakTask.language })
    : null;
  if (fritakHref) {
    for (const type of data.fritakTypes) {
      const id = clean(type.fritakId);
      const title = clean(type.title);
      if (!id || !title) continue;
      docs.push({
        id: type._id,
        kind: "fritak",
        title,
        url: hrefWith(fritakHref, { [PARAM.fritakType]: id }),
        lang: clean(type.titleLang) ?? "nb",
        ...(clean(type.description) ? { text: clean(type.description) } : {}),
      });
    }
  }

  // Companies, so «hva er telefonnummeret til Ferde?» has a source. Their own contact details are
  // then on the allow-list; nothing else is.
  for (const actor of actors) {
    const name = clean(actor.name);
    const url = clean(actor.url);
    if (!name || !url) continue;
    const kind =
      actor.kind === "bps"
        ? "bompengeselskap"
        : actor.kind === "issuer"
          ? "utsteder (brikke og avtale)"
          : "registrering for utenlandske kjøretøy";
    const lines = [
      `${name} er ${kind}.`,
      clean(actor.note),
      `Nettside: ${url}`,
      clean(actor.phone) ? `Telefon: ${clean(actor.phone)}` : undefined,
      clean(actor.email) ? `E-post: ${clean(actor.email)}` : undefined,
    ].filter(Boolean);
    docs.push({
      id: actor._id,
      kind: "actor",
      title: name,
      url,
      lang: "nb",
      synonyms: [clean(actor.actorId) ?? ""].filter(Boolean),
      text: lines.join("\n"),
    });
  }
  return docs;
}

type ActorRow = {
  _id: string;
  actorId: string | null;
  name: string | null;
  kind: string | null;
  url: string | null;
  phone: string | null;
  email: string | null;
  note: string | null;
};

/** Today in Norway, «YYYY-MM-DD». */
const today = () => defaultDeparture().date;

/** Engine value («yes», «unknown», an id) → the value the wizard reads from its URL. */
function paramValue(question: Question, value: string): string {
  if (value === "unknown") return UNKNOWN;
  if (question === "hasAgreement") return toParamValue(question, value);
  if (question === "vehicleOrigin") return toParamValue(question, value);
  return value;
}

export type AssistantContent = { corpus: KnowledgeDoc[]; ports: AssistantPorts };

export async function loadAssistantContent(locale: string): Promise<AssistantContent> {
  const opts = PUBLISHED;
  const [search, flow, actors] = await Promise.all([
    cachedSanity({ query: SEARCH_QUERY, params: { lang: locale }, ...opts }),
    cachedSanity({ query: FLOW_QUERY, params: { lang: locale }, ...opts }),
    cachedSanity({ query: ACTORS_QUERY, params: { lang: locale }, ...opts }),
  ]);
  // Ids and colour keys are compared, so stega markers must go (as in flows/flow.tsx).
  const flowData = flow.data ? stegaClean(flow.data) : null;
  const routing = routingDataFor(flowData);
  const tasks = new Map<string, { href: string; title: string }>();
  for (const t of flowData?.tasks ?? []) {
    const engine = clean(t.engineTask);
    const slug = clean(t.slug);
    if (engine && slug) {
      tasks.set(engine, {
        href: localePath(clean(t.language) ?? locale, slug),
        title: clean(t.title) ?? engine,
      });
    }
  }
  const logos = bpsCompanies("/brand/bps");

  const ports: AssistantPorts = {
    routing,
    async actor(actorId, purpose) {
      const actor = await loadActor(actorId, locale, opts);
      if (!actor) return null;
      const handoff =
        (actor.handoffs ?? []).find((h) => h.purpose === purpose && h.url && !h.fritakId) ??
        (actor.handoffs ?? []).find((h) => h.purpose === purpose && h.url);
      const color = clean(actor.colorKey);
      const logo =
        actor.logo?.url != null
          ? `${actor.logo.url}?h=96`
          : logos.find((c) => c.color === color)?.logoSrc;
      return {
        actorId,
        name: clean(actor.name) ?? actorId,
        ...(color ? { color } : {}),
        ...(logo ? { logo } : {}),
        ...(clean(actor.url) ? { website: clean(actor.url) } : {}),
        ...(clean(actor.phone) ? { phone: clean(actor.phone) } : {}),
        ...(clean(actor.email) ? { email: clean(actor.email) } : {}),
        ...(clean(actor.openingHours) ? { openingHours: clean(actor.openingHours) } : {}),
        ...(clean(actor.note) ? { note: clean(actor.note) } : {}),
        ...(handoff?.url
          ? {
              handoff: {
                url: handoff.url,
                ...(clean(handoff.label) ? { label: clean(handoff.label) } : {}),
              },
            }
          : {}),
      };
    },
    flowHref(task: TaskId, prefill: FlowPrefill) {
      const base = tasks.get(task)?.href;
      if (!base) return null;
      const carry: Record<string, string> = {};
      for (const [question, value] of Object.entries(prefill) as [Question, string][]) {
        carry[PARAM[question]] = paramValue(question, value);
      }
      return hrefWith(base, carry);
    },
    flowTitle: (task) => tasks.get(task)?.title ?? null,
    calculatorHref: (q) =>
      calcHref(localePath(locale, "bompengekalkulator"), {
        ...(q.from ? { from: q.from } : {}),
        ...(q.to ? { to: q.to } : {}),
        date: q.date,
        time: q.time,
        vehicle: q.vehicle,
        fuel: q.fuel,
        agreement: q.agreement,
      }),
    today,
  };

  const corpus = search.data ? corpusOf(search.data, actors.data ?? [], locale) : [];
  return { corpus, ports };
}
