"use client";

import { documentInternationalization } from "@sanity/document-internationalization";
import { nbNOLocale } from "@sanity/locale-nb-no";
import { visionTool } from "@sanity/vision";
import { type DocumentActionComponent, defineConfig, type Template, userHasRole } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import { internationalizedArray } from "sanity-plugin-internationalized-array";
import { media } from "sanity-plugin-media";
import { TranslateAction } from "./actions/translate";
import { apiVersion, dataset, projectId, studioBasePath } from "./env";
import { BASE_LANGUAGE, DOC_I18N_TYPES, FIELD_I18N_TYPES, LANGS } from "./languages";
import { resolve } from "./presentation/resolve";
import { schemaTypes } from "./schema";
import { singletons } from "./singletons";
import { structure } from "./structure";
import { theme } from "./theme";
import { startTool } from "./tools/start";

const languages = LANGS.map(({ id, title }) => ({ id, title }));
const ADMIN_ONLY_TOOLS = new Set(["vision"]);
const BLOCKED_ON_SINGLETON = new Set(["delete", "unpublish", "duplicate"]);
const DOC_I18N = new Set<string>(DOC_I18N_TYPES);
// The glossary is the input to translation, so it is not translated itself.
const TRANSLATABLE = new Set<string>(
  [...DOC_I18N_TYPES, ...FIELD_I18N_TYPES].filter((t) => t !== "glossaryTerm"),
);

// Document-level i18n types are created per language: hide the language-less default templates.
function templates(prev: Template[]): Template[] {
  return prev.filter((t) => !DOC_I18N.has(t.schemaType) || t.id !== t.schemaType);
}

export const studioConfig = defineConfig({
  name: "default",
  title: "autopass.no",
  basePath: studioBasePath,
  projectId,
  dataset,
  theme,
  // Token login: the «Oversett» action sends the editor's token to /api/translate, which checks
  // it against Sanity. Cookie sessions are not readable from the page.
  auth: { loginMethod: "token" },
  plugins: [
    structureTool({ structure, title: "Innhold" }),
    presentationTool({
      title: "Forhåndsvisning",
      resolve,
      previewUrl: { initial: "/", previewMode: { enable: "/api/draft-mode/enable" } },
    }),
    internationalizedArray({
      languages,
      defaultLanguages: [BASE_LANGUAGE],
      // Seed nb only into new, empty fields. Otherwise opening any seeded document creates a draft.
      allowRemovingDefaultLanguages: true,
      fieldTypes: ["string", "text", "url"],
      buttonLocations: ["field"],
      languageDisplay: "titleAndCode",
      languageFilter: { documentTypes: [...FIELD_I18N_TYPES] },
    }),
    documentInternationalization({
      supportedLanguages: languages,
      schemaTypes: [...DOC_I18N_TYPES],
      languageField: "language",
      weakReferences: true,
    }),
    media(),
    visionTool({ defaultApiVersion: apiVersion }),
    // Registered last so bokmål is the default Studio language.
    nbNOLocale(),
  ],
  tools: (prev, { currentUser }) => {
    const all = [startTool(), ...prev];
    // UX only, not access control (PLAN §5.8).
    return userHasRole(currentUser, "administrator")
      ? all
      : all.filter((tool) => !ADMIN_ONLY_TOOLS.has(tool.name));
  },
  schema: { types: schemaTypes, templates },
  document: {
    singletons,
    actions: (prev: DocumentActionComponent[], ctx) => {
      const actions = ctx.singleton
        ? prev.filter((a) => !BLOCKED_ON_SINGLETON.has(a.action ?? ""))
        : prev;
      return TRANSLATABLE.has(ctx.schemaType) ? [...actions, TranslateAction] : actions;
    },
  },
});
