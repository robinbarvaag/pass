import type {
  ACTOR_BY_ID_QUERY_RESULT,
  FLOW_QUERY_RESULT,
  SEARCH_QUERY_RESULT,
} from "@autopass/cms/types";
import { localePath } from "@/lib/i18n";

// Response shaping for /tasks and /actors. Only published content (the route handlers fetch with
// PUBLISHED), only fields the site already shows to everyone, and never a Sanity _id, token or
// internal note. GROQ has already resolved i18n with nb fallback; `*Lang` says which one it is.

export type PublicTask = {
  id: string;
  title: string;
  /** The language `title` and `description` are written in: `lang`, or nb when it fell back. */
  titleLang: string;
  description: string | null;
  /** The task's page on autopass.no, relative to the site root. */
  path: string | null;
  /** Value for /api/v1/route?task=…, when the task is a wizard; null for plain guidance. */
  routeTask: string | null;
  icon: string | null;
};

/** Ids without the `task-` prefix the seed gives them; stable across languages. */
export function publicTaskId(sanityId: string): string {
  return sanityId.replace(/^task-/, "");
}

function langOf(value: unknown, fallback: string): string {
  return typeof value === "string" && value ? value : fallback;
}

export function shapeTasks(data: SEARCH_QUERY_RESULT | null, lang: string): PublicTask[] {
  return (data?.tasks ?? []).flatMap((task) => {
    if (!task.title) return [];
    const language = langOf(task.language, "nb");
    return [
      {
        id: publicTaskId(task._id),
        title: task.title,
        titleLang: langOf(task.titleLang, lang),
        description: task.description ?? null,
        path: task.slug ? localePath(language, task.slug) : null,
        routeTask: task.engineTask ?? null,
        icon: task.icon ?? null,
      },
    ];
  });
}

export type PublicHandoff = {
  /** What the link is for: fritak, faktura, klage, kontakt, avtale or registrering. */
  purpose: string;
  /** The exemption type the link is for, when the company has one link per type. */
  fritakType: string | null;
  label: string | null;
  url: string;
  /** «Dette trenger du»: what to have ready before following the link. */
  whatYouNeed: string[];
};

export type PublicActor = {
  id: string;
  name: string;
  /** bps (bompengeselskap), issuer (utsteder), epass24 or authority (myndighet). */
  kind: string;
  url: string | null;
  phone: string | null;
  email: string | null;
  openingHours: string | null;
  note: string | null;
  logo: { url: string; alt: string | null } | null;
  /** ISO date the company's details were last checked by an editor. */
  reviewedAt: string | null;
  handoffs: PublicHandoff[];
};

type ActorDoc = NonNullable<ACTOR_BY_ID_QUERY_RESULT>;

export function shapeHandoffs(handoffs: ActorDoc["handoffs"]): PublicHandoff[] {
  return (handoffs ?? []).flatMap((h) =>
    h.purpose && h.url
      ? [
          {
            purpose: h.purpose,
            fritakType: h.fritakId ?? null,
            label: h.label ?? null,
            url: h.url,
            whatYouNeed: (h.whatYouNeed ?? []).flatMap((i) => (i.text ? [i.text] : [])),
          },
        ]
      : [],
  );
}

/** A company as the API shows it; null for a document without id, name or kind. */
export function shapeActor(doc: ACTOR_BY_ID_QUERY_RESULT): PublicActor | null {
  if (!doc?.actorId || !doc.name || !doc.kind) return null;
  return {
    id: doc.actorId,
    name: doc.name,
    kind: doc.kind,
    url: doc.url ?? null,
    phone: doc.phone ?? null,
    email: doc.email ?? null,
    openingHours: doc.openingHours ?? null,
    note: doc.note ?? null,
    logo: doc.logo?.url ? { url: doc.logo.url, alt: doc.logo.alt ?? null } : null,
    reviewedAt: doc.reviewedAt ?? null,
    handoffs: shapeHandoffs(doc.handoffs),
  };
}

export type ActorSummary = {
  id: string;
  name: string;
  kind: string | null;
  url: string | null;
  note: string | null;
  /** Where to get a tag and an agreement with this issuer. */
  agreementUrl: string | null;
  supportsHeavyVehicles: boolean;
};

type FlowActor = NonNullable<FLOW_QUERY_RESULT>["actors"][number];

/** The short form, for lists of choices (issuers in /route). */
export function summarizeActor(id: string, doc: FlowActor | undefined, name: string): ActorSummary {
  return {
    id,
    name: doc?.name ?? name,
    kind: doc?.kind ?? null,
    url: doc?.url ?? null,
    note: doc?.note ?? null,
    agreementUrl: doc?.agreementUrl ?? null,
    supportsHeavyVehicles: doc?.supportsHeavyVehicles ?? false,
  };
}
