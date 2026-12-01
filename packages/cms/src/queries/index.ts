import { defineQuery } from "groq";

// i18n is resolved here (locale → nb), so components never see internationalized arrays.
// $lang is always one of LOCALES.

export const SETTINGS_QUERY = defineQuery(`*[_id == "settings"][0]{
  siteName,
  "officialLine": coalesce(officialLine[language == $lang][0].value, officialLine[language == "nb"][0].value),
  "fraudLinkLabel": coalesce(fraudLinkLabel[language == $lang][0].value, fraudLinkLabel[language == "nb"][0].value),
  fraudLinkHref,
  "privacyLine": coalesce(privacyLine[language == $lang][0].value, privacyLine[language == "nb"][0].value),
  accessibilityStatementUrl
}`);

// A link target (page or task), flattened so typegen gives plain strings. hrefFor() in the app
// turns it into a URL.
const TARGET = `{
  _type,
  "language": select(_type == "page" => language, _type == "task" => select(
    defined(slug[language == $lang][0].value) => $lang, "nb"
  )),
  "title": select(
    _type == "page" => title,
    _type == "task" => coalesce(title[language == $lang][0].value, title[language == "nb"][0].value)
  ),
  "slug": select(
    _type == "page" => slug.current,
    _type == "task" => coalesce(slug[language == $lang][0].value, slug[language == "nb"][0].value)
  )
}`;

const LINK = `{
  _key, externalUrl,
  "label": coalesce(label[language == $lang][0].value, label[language == "nb"][0].value),
  "description": coalesce(description[language == $lang][0].value, description[language == "nb"][0].value),
  "target": target->${TARGET}
}`;

export const NAVIGATION_QUERY = defineQuery(`*[_id == "navigation"][0]{
  "primary": primary[]{
    _key, groupId,
    "label": coalesce(label[language == $lang][0].value, label[language == "nb"][0].value),
    "links": links[]${LINK}
  },
  "toolbar": toolbar[]${LINK},
  "footer": footer[]{
    _key, groupId,
    "label": coalesce(label[language == $lang][0].value, label[language == "nb"][0].value),
    "links": links[]${LINK}
  }
}`);

// No now() here: the result is cached, so the time window is applied in the app (getNotices).
export const NOTICES_QUERY = defineQuery(`*[_type == "notice" && language == $lang]
  | order(_createdAt desc){ _id, tone, placement, body, validFrom, validTo, "taskIds": tasks[]._ref }`);

const TASK_CARD = `{
  _id,
  "title": coalesce(title[language == $lang][0].value, title[language == "nb"][0].value),
  "description": coalesce(description[language == $lang][0].value, description[language == "nb"][0].value),
  "slug": coalesce(slug[language == $lang][0].value, slug[language == "nb"][0].value),
  "language": select(defined(slug[language == $lang][0].value) => $lang, "nb"),
  icon,
  engineTask
}`;

export const HOME_QUERY = defineQuery(`*[_id == "home"][0]{
  "heading": coalesce(heading[language == $lang][0].value, heading[language == "nb"][0].value),
  "intro": coalesce(intro[language == $lang][0].value, intro[language == "nb"][0].value),
  "tasks": tasks[]->${TASK_CARD}
}`);

const ACTOR_CARD = `{
  _id, actorId, name, kind, colorKey, url, phone, email,
  "note": coalesce(note[language == $lang][0].value, note[language == "nb"][0].value),
  "logo": logo{ alt, "url": asset->url }
}`;

const BODY = `body[]{
  ...,
  _type == "block" => {
    markDefs[]{
      ...,
      _type == "internalLink" => {
        "target": reference->${TARGET}
      },
      _type == "handoffLink" => {
        "actor": actor->{ name, url, colorKey }
      }
    }
  },
  _type == "actorList" => {
    "items": select(
      kind == "selected" => actors[]->${ACTOR_CARD},
      *[_type == "actor" && kind == ^.kind] | order(name asc)${ACTOR_CARD}
    )
  }
}`;

export const PAGE_QUERY =
  defineQuery(`*[_type == "page" && language == $lang && slug.current == $slug][0]{
  _id, title, lead, textLang, reviewedAt,
  "slug": slug.current,
  ${BODY},
  "contacts": contacts[]{
    _key, name, role, url, phone, email, group, resolver,
    "actor": actor->${ACTOR_CARD}
  },
  faqs,
  "tasks": tasks[]->${TASK_CARD},
  "source": source{ url, lastUpdated }
}`);

export const TASK_QUERY =
  defineQuery(`*[_type == "task" && count(slug[language == $lang && value == $slug]) > 0][0]{
  _id, icon, engineTask,
  "title": coalesce(title[language == $lang][0].value, title[language == "nb"][0].value),
  "intro": coalesce(intro[language == $lang][0].value, intro[language == "nb"][0].value),
  "pages": *[_type == "page" && language == $lang && ^._id in tasks[]._ref] | order(title asc){
    _id, title, lead, "slug": slug.current
  },
  "rules": *[_type == "rule" && ^._id in tasks[]._ref]{
    _id, kind, source,
    "title": coalesce(title[language == $lang][0].value, title[language == "nb"][0].value),
    "text": coalesce(text[language == $lang][0].value, text[language == "nb"][0].value)
  }
}`);

export const SLUGS_QUERY = defineQuery(`{
  "pages": *[_type == "page" && defined(slug.current)]{ "slug": slug.current, "lang": language },
  "tasks": *[_type == "task"]{ "slugs": slug[defined(value)]{ "slug": value, "lang": language } }
}`);

export const ACTORS_QUERY = defineQuery(`*[_type == "actor"] | order(name asc)${ACTOR_CARD}`);
