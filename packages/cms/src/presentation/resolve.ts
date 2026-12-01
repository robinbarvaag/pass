import {
  type DocumentLocation,
  defineDocuments,
  defineLocations,
  type PresentationPluginOptions,
} from "sanity/presentation";
import { BASE_LANGUAGE, type I18nValue, isLocale, LANGS, pickLang } from "../languages";

const prefix = (lang: string) => (lang === BASE_LANGUAGE ? "" : `/${lang}`);

const PAGE_OR_TASK = `(
  (_type == "page" && slug.current == $slug && language == $lang) ||
  (_type == "task" && count(slug[language == $lang && value == $slug]) > 0)
)`;

export const resolve: NonNullable<PresentationPluginOptions["resolve"]> = {
  mainDocuments: defineDocuments([
    { route: "/", filter: `_id == "home"` },
    {
      // Must come before "/:slug", which would otherwise read /en as a page slug.
      route: "/:locale",
      resolve: ({ params }) => (isLocale(params.locale) ? { filter: `_id == "home"` } : undefined),
    },
    {
      route: "/:locale/:slug",
      resolve: ({ params }) =>
        isLocale(params.locale)
          ? { filter: PAGE_OR_TASK, params: { slug: params.slug ?? "", lang: params.locale } }
          : undefined,
    },
    {
      route: "/:slug",
      resolve: ({ params }) => ({
        filter: PAGE_OR_TASK,
        params: { slug: params.slug ?? "", lang: BASE_LANGUAGE },
      }),
    },
  ]),
  locations: {
    home: defineLocations({
      locations: [{ title: "Forside", href: "/" }],
      message: "Forsiden",
    }),
    settings: defineLocations({
      locations: [{ title: "Forside", href: "/" }],
      message: "Brukes på alle sider",
      tone: "caution",
    }),
    navigation: defineLocations({
      locations: [{ title: "Forside", href: "/" }],
      message: "Menyen vises på alle sider",
      tone: "caution",
    }),
    page: defineLocations({
      select: { title: "title", slug: "slug.current", language: "language" },
      resolve: (doc) => {
        if (!doc?.slug) return null;
        const lang = isLocale(doc.language) ? doc.language : BASE_LANGUAGE;
        return {
          locations: [{ title: doc.title ?? "Uten tittel", href: `${prefix(lang)}/${doc.slug}` }],
        };
      },
    }),
    task: defineLocations({
      select: { title: "title", slug: "slug" },
      resolve: (doc) => {
        const slugs = doc?.slug as I18nValue[] | undefined;
        const locations = LANGS.flatMap((l): DocumentLocation[] => {
          const slug = slugs?.find((s) => s.language === l.id)?.value;
          if (!slug) return [];
          const title = pickLang(doc?.title as I18nValue[] | undefined, l.id) ?? "Oppgave";
          return [{ title: `${title} (${l.id})`, href: `${prefix(l.id)}/${slug}` }];
        });
        return locations.length ? { locations } : null;
      },
    }),
  },
};
