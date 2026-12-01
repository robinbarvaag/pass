import { BellIcon } from "@sanity/icons/Bell";
import { BookIcon } from "@sanity/icons/Book";
import { CaseIcon } from "@sanity/icons/Case";
import { ClockIcon } from "@sanity/icons/Clock";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import type { FolderIcon } from "@sanity/icons/Folder";
import { PackageIcon } from "@sanity/icons/Package";
import { TagIcon } from "@sanity/icons/Tag";
import { TaskIcon } from "@sanity/icons/Task";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import type { ConfigContext } from "sanity";
import type { ListItemBuilder, StructureBuilder, StructureResolver } from "sanity/structure";
import { apiVersion } from "../env";
import { LANGS } from "../languages";
import { SINGLETONS } from "../singletons";

/** Every document type must have a place here (checked by test/structure.test.ts). */
export const PLACED_TYPES = new Set([
  "task",
  "page",
  "rule",
  "notice",
  "actor",
  "fritakType",
  "home",
  "navigation",
  "settings",
  "glossaryTerm",
]);

/** Plugin types editors never open directly. */
export const HIDDEN_TYPES = new Set(["translation.metadata", "media.tag"]);

function filtered(
  S: StructureBuilder,
  id: string,
  title: string,
  type: string,
  filter: string,
  params: Record<string, unknown> = {},
) {
  return S.listItem()
    .id(id)
    .title(title)
    .schemaType(type)
    .child(
      S.documentList()
        .id(`${id}-list`)
        .title(title)
        .schemaType(type)
        .apiVersion(apiVersion)
        .filter(filter)
        .params({ ...params, type }),
    );
}

/** Document-level i18n types get one list per language, plus «Alle». */
function perLanguage(
  S: StructureBuilder,
  type: string,
  title: string,
  icon: typeof DocumentTextIcon,
) {
  return S.listItem()
    .id(`${type}-by-language`)
    .title(title)
    .icon(icon)
    .child(
      S.list()
        .id(`${type}-languages`)
        .title(title)
        .items([
          ...LANGS.map((l) =>
            filtered(
              S,
              `${type}-${l.id}`,
              `${l.title}`,
              type,
              "_type == $type && language == $lang",
              {
                lang: l.id,
              },
            ).icon(icon),
          ),
          S.divider(),
          S.documentTypeListItem(type).id(`${type}-all`).title("Alle språk"),
        ]),
    );
}

function group(
  S: StructureBuilder,
  id: string,
  title: string,
  items: ListItemBuilder[],
  icon: typeof FolderIcon,
) {
  return S.listItem()
    .id(id)
    .title(title)
    .icon(icon)
    .child(S.list().id(`${id}-list`).title(title).items(items));
}

const NOT_REVIEWED = `_type == $type && (!defined(reviewedAt) || reviewedAt < $cutoff)`;

function sixMonthsAgo(): string {
  const d = new Date();
  d.setMonth(d.getMonth() - 6);
  return d.toISOString().slice(0, 10);
}

/** Organised by editor tasks, not by schema (PLAN §5.2), Norwegian everywhere. */
export function buildStructure(S: StructureBuilder, context: ConfigContext) {
  const cutoff = sixMonthsAgo();
  return S.list()
    .id("root")
    .title("Innhold")
    .items([
      S.divider().title("Oppgaver"),
      orderableDocumentListDeskItem({
        type: "task",
        id: "tasks",
        title: "Oppgaver (dra for å sortere)",
        icon: TaskIcon,
        S,
        context,
      }),

      S.divider().title("Innhold"),
      S.listItem().singleton(SINGLETONS.home.id),
      perLanguage(S, "page", "Referansesider", DocumentTextIcon),
      S.documentTypeListItem("rule").id("rules").title("Regler og fakta").icon(DocumentsIcon),
      group(
        S,
        "notices",
        "Varsler",
        [
          filtered(
            S,
            "notices-active",
            "Aktive nå",
            "notice",
            "_type == $type && (!defined(validFrom) || validFrom <= now()) && (!defined(validTo) || validTo > now())",
          ).icon(BellIcon),
          S.documentTypeListItem("notice").id("notices-all").title("Alle varsler"),
        ],
        BellIcon,
      ),

      S.divider().title("Selskaper og bompengedata"),
      filtered(S, "actors-bps", "Bompengeselskap", "actor", '_type == $type && kind == "bps"').icon(
        CaseIcon,
      ),
      filtered(S, "actors-issuer", "Utstedere", "actor", '_type == $type && kind == "issuer"').icon(
        TagIcon,
      ),
      filtered(
        S,
        "actors-other",
        "Epass24 og myndigheter",
        "actor",
        '_type == $type && kind in ["epass24", "authority"]',
      ).icon(PackageIcon),
      orderableDocumentListDeskItem({
        type: "fritakType",
        id: "fritak-types",
        title: "Fritakstyper",
        icon: TagIcon,
        S,
        context,
      }),

      S.divider().title("Kontroll"),
      group(
        S,
        "review",
        "Ikke kontrollert siste 6 mnd",
        [
          filtered(S, "review-pages", "Referansesider", "page", NOT_REVIEWED, { cutoff }),
          filtered(S, "review-actors", "Selskaper", "actor", NOT_REVIEWED, { cutoff }),
          filtered(S, "review-rules", "Regler og fakta", "rule", NOT_REVIEWED, { cutoff }),
          filtered(S, "review-fritak", "Fritakstyper", "fritakType", NOT_REVIEWED, { cutoff }),
        ],
        ClockIcon,
      ),

      S.divider().title("Oversettelse"),
      S.documentTypeListItem("glossaryTerm").id("glossary").title("Ordliste").icon(BookIcon),

      S.divider().title("Navigasjon og oppsett"),
      S.listItem().singleton(SINGLETONS.navigation.id),
      S.listItem().singleton(SINGLETONS.settings.id),

      // Fallback so a new type is never invisible. The structure test keeps this empty.
      ...S.documentTypeListItems().filter((item) => {
        const id = item.getId() ?? "";
        return !PLACED_TYPES.has(id) && !HIDDEN_TYPES.has(id);
      }),
    ]);
}

export const structure: StructureResolver = (S, context) => buildStructure(S, context);
