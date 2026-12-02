import { getPublishedId, type ValidationContext } from "sanity";
import { apiVersion } from "../env";
import { LOCALES } from "../languages";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** First path segments the app or proxy owns. A page with one of these would never be reached. */
export const RESERVED_SLUGS = new Set<string>([
  ...LOCALES,
  "studio",
  "api",
  "_next",
  "_vercel",
  // Routes the app serves itself.
  "sok",
  "bompengekalkulator",
  "roadmap",
  "bompengeselskap-kart",
]);

// Tasks and reference pages share one URL namespace per language: /<slug> (nb) and /<lang>/<slug>.
// Every variant of the edited document (published, draft, release versions) is excluded.
const TAKEN = `count(*[
  !sanity::versionOf($published) && (
    (_type == "page" && language == $lang && slug.current == $slug) ||
    (_type == "task" && count(slug[language == $lang && value == $slug]) > 0)
  )
]) > 0`;

export async function isSlugTaken(slug: string, lang: string, ctx: ValidationContext) {
  const published = getPublishedId(ctx.document?._id ?? "");
  const client = ctx.getClient({ apiVersion });
  return client.fetch<boolean>(TAKEN, { slug, lang, published });
}

/** Count other documents of a type with the same value in a field (motor-ID uniqueness). */
export async function countOthers(
  type: string,
  field: string,
  value: string,
  ctx: ValidationContext,
) {
  const published = getPublishedId(ctx.document?._id ?? "");
  return ctx
    .getClient({ apiVersion })
    .fetch<number>(
      `count(*[_type == $type && ${field} == $value && !sanity::versionOf($published)])`,
      {
        type,
        value,
        published,
      },
    );
}
