// The public read API (K19, PLAN §3.9): JSON in, JSON out, the same for every origin. No cookies
// are read or set, and nothing about the caller is stored or logged here. Errors are RFC 9457
// problem details. Rate limiting is not done in the app (PLAN §5.8: the WAF in front).

export const API_VERSION = "1.0.0";
export const API_BASE = "/api/v1";

/** Every path the API serves, as the OpenAPI document lists them. */
export const PUBLIC_API_PATHS = [
  `${API_BASE}/tasks`,
  `${API_BASE}/actors`,
  `${API_BASE}/route`,
  `${API_BASE}/toll-estimate`,
  `${API_BASE}/openapi.json`,
] as const;

/**
 * CORS for a public, read-only API: any origin may read, only GET and HEAD, and no credentials
 * (Access-Control-Allow-Credentials is never sent, so browsers never attach cookies).
 */
export const CORS_HEADERS: Readonly<Record<string, string>> = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, HEAD, OPTIONS",
  "access-control-allow-headers": "accept, accept-language",
  "access-control-max-age": "86400",
};

/** Content from Sanity: a minute in shared caches; publishing renews the server cache at once. */
export const CONTENT_CACHE = "public, max-age=60, stale-while-revalidate=300";
/** Fixtures and the API description change only with a deploy. */
export const STATIC_CACHE = "public, max-age=3600";

function headers(contentType: string, cacheControl: string): Headers {
  const h = new Headers(CORS_HEADERS);
  h.set("content-type", contentType);
  h.set("cache-control", cacheControl);
  h.set("x-content-type-options", "nosniff");
  return h;
}

export function jsonResponse(body: unknown, cacheControl = CONTENT_CACHE): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: headers("application/json; charset=utf-8", cacheControl),
  });
}

/** One wrong or missing query parameter. */
export type ParamError = { parameter: string; detail: string };

export type ProblemType = "invalid-parameter" | "unsupported-route" | "content-unavailable";

/** RFC 9457 problem details. `errors` and `supportedRoutes` are this API's extensions. */
export type Problem = {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  errors?: ParamError[];
  supportedRoutes?: { from: string; to: string }[];
};

export const PROBLEM_TYPE_PREFIX = "urn:autopass:problem:";

const PROBLEM: Record<ProblemType, { status: number; title: string; detail: string }> = {
  "invalid-parameter": {
    status: 400,
    title: "Ugyldig forespørsel",
    detail: "Én eller flere parametere mangler eller er ugyldige. Se errors.",
  },
  "unsupported-route": {
    status: 400,
    title: "Strekningen støttes ikke",
    detail:
      "Kalkulatoren har bare eksempelruter mellom faste steder. Se supportedRoutes for strekningene som finnes.",
  },
  "content-unavailable": {
    status: 503,
    title: "Innholdet er ikke tilgjengelig",
    detail: "Innholdet kunne ikke hentes akkurat nå. Prøv igjen om litt.",
  },
};

export function problemBody(
  type: ProblemType,
  instance: string,
  extra: Pick<Problem, "errors" | "supportedRoutes"> = {},
): Problem {
  const { status, title, detail } = PROBLEM[type];
  return { type: `${PROBLEM_TYPE_PREFIX}${type}`, title, status, detail, instance, ...extra };
}

export function problemResponse(
  type: ProblemType,
  instance: string,
  extra: Pick<Problem, "errors" | "supportedRoutes"> = {},
): Response {
  const body = problemBody(type, instance, extra);
  return new Response(JSON.stringify(body), {
    status: body.status,
    headers: headers("application/problem+json; charset=utf-8", "no-store"),
  });
}

/** CORS preflight. Simple GETs need none, but a client that sends other headers asks first. */
export function preflightResponse(): Response {
  return new Response(null, { status: 204, headers: new Headers(CORS_HEADERS) });
}
