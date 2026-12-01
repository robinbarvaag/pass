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
  // The language heading and intro are written in, so a nb fallback is marked lang="nb" (WCAG 3.1.2).
  "headingLang": select(defined(heading[language == $lang][0].value) => $lang, "nb"),
  "tasks": tasks[]->${TASK_CARD},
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

// --- Veivisere (S2–S4) -----------------------------------------------------------------------
// Routing is done by resolveActor in @autopass/core/routing. These queries only supply names,
// labels and handoff targets for what the engine has already decided.

/** Everything a wizard step needs besides the engine result: actor names, fritak types, task URLs. */
export const FLOW_QUERY = defineQuery(`{
  "actors": *[_type == "actor" && defined(actorId)] | order(name asc){
    actorId, name, kind, colorKey, url,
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
