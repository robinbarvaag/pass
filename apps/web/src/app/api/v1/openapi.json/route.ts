import { jsonResponse, preflightResponse, STATIC_CACHE } from "@/lib/public-api/http";
import { openApiDocument } from "@/lib/public-api/openapi";

// GET /api/v1/openapi.json — the API's OpenAPI 3.1 description (PLAN §3.9). Built from the
// handlers' own constants; reads nothing per request, so it is prerendered.
export function GET() {
  return jsonResponse(openApiDocument(), STATIC_CACHE);
}

export function OPTIONS() {
  return preflightResponse();
}
