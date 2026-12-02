import { defineQuery } from "groq";

export * from "./search";

// i18n is resolved here (locale → nb), so components never see internationalized arrays.
// $lang is always one of LOCALES.

// "<field>Lang" is the language a field-i18n text is written in: $lang, or "nb" when it fell back.
// The site marks a fallback with lang="nb" (WCAG 3.1.2), as HOME_QUERY does with headingLang.
export const SETTINGS_QUERY = defineQuery(`*[_id == "settings"][0]{
  siteName,
  "officialLine": coalesce(officialLine[language == $lang][0].value, officialLine[language == "nb"][0].value),
  "officialLineLang": select(defined(officialLine[language == $lang][0].value) => $lang, "nb"),
  "fraudLinkLabel": coalesce(fraudLinkLabel[language == $lang][0].value, fraudLinkLabel[language == "nb"][0].value),
  "fraudLinkLabelLang": select(defined(fraudLinkLabel[language == $lang][0].value) => $lang, "nb"),
  fraudLinkHref,
  "privacyLine": coalesce(privacyLine[language == $lang][0].value, privacyLine[language == "nb"][0].value),
  "privacyLineLang": select(defined(privacyLine[language == $lang][0].value) => $lang, "nb"),
  accessibilityStatementUrl
}`);

// A link target (page or task), flattened so typegen gives plain strings. hrefFor() in the app
// turns it into a URL.
// A page target follows its translation (document i18n, translation.metadata) into $lang when one
// is published, so a link to the nb page opens the English page on /en. Otherwise it stays on the
// page it points to, in that page's language.
const PAGE_IN_LANG = `*[_type == "translation.metadata" && references(^._id)][0].translations[language == $lang][0].value->`;

const TARGET = `{
  _type,
  "language": select(
    _type == "page" => select(defined(${PAGE_IN_LANG}slug.current) => $lang, language),
    _type == "task" => select(defined(slug[language == $lang][0].value) => $lang, "nb")
  ),
  "title": select(
    _type == "page" => coalesce(${PAGE_IN_LANG}title, title),
    _type == "task" => coalesce(title[language == $lang][0].value, title[language == "nb"][0].value)
  ),
  // The language the title is written in (målform for pages), for lang on a link label.
  "titleLang": select(
    _type == "page" => select(
      defined(${PAGE_IN_LANG}title) => coalesce(${PAGE_IN_LANG}textLang, $lang),
      coalesce(textLang, language)
    ),
    _type == "task" => select(defined(title[language == $lang][0].value) => $lang, "nb")
  ),
  "slug": select(
    _type == "page" => coalesce(${PAGE_IN_LANG}slug.current, slug.current),
    _type == "task" => coalesce(slug[language == $lang][0].value, slug[language == "nb"][0].value)
  )
}`;

// "route" is an app page (navLink.route, e.g. the calculator); "routeLang" is the visitor's
// language, so the link opens the page in it.
const LINK = `{
  _key, externalUrl, route,
  "routeLang": select(defined(route) => $lang),
  "label": coalesce(label[language == $lang][0].value, label[language == "nb"][0].value),
  "labelLang": select(defined(label[language == $lang][0].value) => $lang, "nb"),
  // A link without its own hint borrows its task's tile text, so menu panels always have hints.
  "description": coalesce(
    description[language == $lang][0].value,
    description[language == "nb"][0].value,
    select(target->_type == "task" => coalesce(
      target->description[language == $lang][0].value,
      target->description[language == "nb"][0].value
    ))
  ),
  "descriptionLang": select(
    defined(description[language == $lang][0].value) => $lang,
    defined(description[language == "nb"][0].value) => "nb",
    target->_type == "task" && defined(target->description[language == $lang][0].value) => $lang,
    "nb"
  ),
  "target": target->${TARGET}
}`;

export const NAVIGATION_QUERY = defineQuery(`*[_id == "navigation"][0]{
  "primary": primary[]{
    _key, groupId,
    "label": coalesce(label[language == $lang][0].value, label[language == "nb"][0].value),
    "labelLang": select(defined(label[language == $lang][0].value) => $lang, "nb"),
    "links": links[]${LINK}
  },
  "toolbar": toolbar[]${LINK},
  "footer": footer[]{
    _key, groupId,
    "label": coalesce(label[language == $lang][0].value, label[language == "nb"][0].value),
    "labelLang": select(defined(label[language == $lang][0].value) => $lang, "nb"),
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
  // The language heading and intro are written in, so a nb fallback is marked lang="nb" (WCAG 3.1.2).
  "headingLang": select(defined(heading[language == $lang][0].value) => $lang, "nb"),
  "tasks": tasks[]->${TASK_CARD},
  // Fixed links on the home page (audience doors, «Slik fungerer bompenger»), resolved into $lang
  // like menu links, so /en links to /en/heavy-vehicles and not to the nb slug.
  "fixedLinks": {
    "tunge": *[_type == "task" && _id == "task-tunge"][0]${TARGET},
    "utenlandsk": *[_type == "task" && _id == "task-utenlandsk"][0]${TARGET},
    "about": *[_type == "page" && _id == "page-nb-om-bompengeordningen"][0]${TARGET}
  },
  "discount": *[_type == "rule" && _id == "rule-brikkerabatt-20"][0]{
    _id, source,
    "title": coalesce(title[language == $lang][0].value, title[language == "nb"][0].value)
  }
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
  "titleLang": select(defined(title[language == $lang][0].value) => $lang, "nb"),
  "introLang": select(defined(intro[language == $lang][0].value) => $lang, "nb"),
  "pages": *[_type == "page" && language == $lang && ^._id in tasks[]._ref] | order(title asc){
    _id, title, lead, "slug": slug.current
  },
  "rules": *[_type == "rule" && ^._id in tasks[]._ref]{
    _id, kind, source,
    "title": coalesce(title[language == $lang][0].value, title[language == "nb"][0].value),
    "text": coalesce(text[language == $lang][0].value, text[language == "nb"][0].value),
    "titleLang": select(defined(title[language == $lang][0].value) => $lang, "nb"),
    "textLang": select(defined(text[language == $lang][0].value) => $lang, "nb")
  }
}`);

export const SLUGS_QUERY = defineQuery(`{
  "pages": *[_type == "page" && defined(slug.current)]{ "slug": slug.current, "lang": language },
  "tasks": *[_type == "task"]{ "slugs": slug[defined(value)]{ "slug": value, "lang": language } }
}`);

/**
 * Every published URL with its versions in the other languages, for the language switcher.
 * Pages are grouped by their translation.metadata (document i18n); a task has one slug per
 * language (field i18n). A version whose document is not published has no slug and is skipped.
 */
export const LANGUAGE_VERSIONS_QUERY = defineQuery(`{
  "pages": *[_type == "page" && defined(slug.current) && defined(language)]{
    "slug": slug.current,
    "lang": language,
    "versions": *[_type == "translation.metadata" && references(^._id)][0].translations[]{
      "lang": language,
      "slug": value->slug.current
    }
  },
  "tasks": *[_type == "task"]{ "slugs": slug[defined(value)]{ "slug": value, "lang": language } }
}`);

export const ACTORS_QUERY = defineQuery(`*[_type == "actor"] | order(name asc)${ACTOR_CARD}`);

// --- Veivisere (S2–S4) -----------------------------------------------------------------------
// Routing is done by resolveActor in @autopass/core/routing. These queries only supply names,
// labels and handoff targets for what the engine has already decided.

/** Everything a wizard step needs besides the engine result: actor names, fritak types, task URLs. */
export const FLOW_QUERY = defineQuery(`{
  "actors": *[_type == "actor" && defined(actorId)] | order(name asc){
    actorId, name, kind, colorKey, url, customerTypes, supportsHeavyVehicles,
    "note": coalesce(note[language == $lang][0].value, note[language == "nb"][0].value),
    "logo": logo{ alt, "url": asset->url },
    "agreementUrl": coalesce(
      handoffs[purpose == "avtale"][0].url[language == $lang][0].value,
      handoffs[purpose == "avtale"][0].url[language == "nb"][0].value
    )
  },
  "fritakTypes": *[_type == "fritakType" && defined(fritakId)] | order(orderRank asc){
    fritakId, basis,
    "title": coalesce(title[language == $lang][0].value, title[language == "nb"][0].value),
    "description": coalesce(description[language == $lang][0].value, description[language == "nb"][0].value),
    "projects": projects[]{ _key, name, "owner": actor->actorId }
  },
  "tasks": *[_type == "task" && defined(engineTask)]{
    engineTask,
    "title": coalesce(title[language == $lang][0].value, title[language == "nb"][0].value),
    "slug": coalesce(slug[language == $lang][0].value, slug[language == "nb"][0].value),
    "language": select(defined(slug[language == $lang][0].value) => $lang, "nb")
  }
}`);

/** «Ditt kort»: the actor the engine chose, with every handoff resolved for $lang. */
export const ACTOR_BY_ID_QUERY = defineQuery(`*[_type == "actor" && actorId == $actorId][0]{
  _id, actorId, name, kind, colorKey, url, phone, email, reviewedAt,
  "note": coalesce(note[language == $lang][0].value, note[language == "nb"][0].value),
  "openingHours": coalesce(openingHours[language == $lang][0].value, openingHours[language == "nb"][0].value),
  "logo": logo{ alt, "url": asset->url },
  "handoffs": handoffs[]{
    _key, purpose,
    "fritakId": fritakType->fritakId,
    "label": coalesce(label[language == $lang][0].value, label[language == "nb"][0].value),
    "url": coalesce(url[language == $lang][0].value, url[language == "nb"][0].value),
    "whatYouNeed": whatYouNeed[]{
      _key,
      "text": coalesce(text[language == $lang][0].value, text[language == "nb"][0].value)
    }
  }
}`);
