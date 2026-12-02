import { describe, expect, it } from "vitest";
import { PUBLIC_API_PATHS } from "@/lib/public-api/http";
import { openApiDocument } from "@/lib/public-api/openapi";
import { ROUTE_PARAMS } from "@/lib/public-api/routing";
import { PLACE_IDS, TOLL_PARAMS, TOLL_STATIONS } from "@/lib/public-api/toll";

type Obj = Record<string, unknown>;
const doc = openApiDocument() as Obj;
const paths = doc.paths as Record<string, { get: Obj }>;

function parameterNames(path: string): string[] {
  return (paths[path]?.get.parameters as { name: string }[] | undefined)?.map((p) => p.name) ?? [];
}

/** Every "$ref" string anywhere in the document. */
function refs(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) for (const v of value) refs(v, out);
  else if (value && typeof value === "object") {
    for (const [key, v] of Object.entries(value)) {
      if (key === "$ref" && typeof v === "string") out.push(v);
      else refs(v, out);
    }
  }
  return out;
}

describe("openApiDocument", () => {
  it("is OpenAPI 3.1 and lists exactly the paths the handlers serve", () => {
    expect(doc.openapi).toBe("3.1.0");
    expect(Object.keys(paths)).toEqual([...PUBLIC_API_PATHS]);
    for (const path of PUBLIC_API_PATHS) {
      expect(Object.keys(paths[path] ?? {}), path).toEqual(["get"]);
    }
  });

  it("documents every parameter the handlers accept", () => {
    expect(parameterNames("/api/v1/route").sort()).toEqual(Object.keys(ROUTE_PARAMS).sort());
    expect(parameterNames("/api/v1/toll-estimate").sort()).toEqual(Object.keys(TOLL_PARAMS).sort());
    expect(parameterNames("/api/v1/tasks")).toEqual(["lang"]);
    expect(parameterNames("/api/v1/actors")).toEqual(["lang"]);
  });

  it("documents the 400 problem response on every endpoint with parameters", () => {
    for (const path of [
      "/api/v1/tasks",
      "/api/v1/actors",
      "/api/v1/route",
      "/api/v1/toll-estimate",
    ]) {
      const responses = paths[path]?.get.responses as Obj;
      expect(Object.keys(responses), path).toContain("400");
      expect(JSON.stringify(responses["400"])).toContain("application/problem+json");
    }
  });

  it("resolves every schema reference", () => {
    const schemas = (doc.components as { schemas: Obj }).schemas;
    for (const ref of refs(doc)) {
      const name = ref.replace("#/components/schemas/", "");
      expect(schemas[name], ref).toBeDefined();
    }
  });

  it("states the sample-data caveats and the NVDB licence attribution", () => {
    const text = JSON.stringify(doc);
    expect(text).toContain("Eksempeldata");
    expect(text).toContain(TOLL_STATIONS.attribution);
    expect(text).toContain("NLOD");
    for (const id of PLACE_IDS) expect(text).toContain(`"${id}"`);
  });
});
