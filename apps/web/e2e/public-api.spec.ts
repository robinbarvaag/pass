import { type APIResponse, expect, test } from "@playwright/test";

// K19: the public read API on the running site. The API has no viewport and no scripts, so it
// runs in one project only. httpCredentials (playwright.config.ts) pass the prototype's gate.

test.skip(
  () => test.info().project.name !== "desktop-1440",
  "The API is the same in every project",
);

const PATHS = [
  "/api/v1/tasks",
  "/api/v1/actors",
  "/api/v1/route",
  "/api/v1/toll-estimate",
  "/api/v1/openapi.json",
];

async function expectJson(response: APIResponse, status = 200) {
  expect(response.status(), response.url()).toBe(status);
  expect(response.headers()["content-type"]).toContain("application/json");
  expect(response.headers()["access-control-allow-origin"]).toBe("*");
  expect(response.headers()["set-cookie"]).toBeUndefined();
  return response.json();
}

async function expectProblem(response: APIResponse, type: string) {
  expect(response.status(), response.url()).toBe(400);
  expect(response.headers()["content-type"]).toContain("application/problem+json");
  expect(response.headers()["access-control-allow-origin"]).toBe("*");
  const body = await response.json();
  expect(body).toMatchObject({ type: `urn:autopass:problem:${type}`, status: 400 });
  expect(typeof body.title).toBe("string");
  expect(typeof body.detail).toBe("string");
  return body;
}

test("openapi.json parses as OpenAPI 3.1 and lists every route", async ({ request }) => {
  const doc = await expectJson(await request.get("/api/v1/openapi.json"));
  expect(doc.openapi).toBe("3.1.0");
  expect(Object.keys(doc.paths)).toEqual(PATHS);
  for (const path of PATHS) expect(doc.paths[path].get, path).toBeDefined();
  expect(JSON.stringify(doc)).toContain("Eksempeldata");
});

test("tasks: 200 with the published tasks, in the language asked for", async ({ request }) => {
  const body = await expectJson(await request.get("/api/v1/tasks?lang=en"));
  expect(body.lang).toBe("en");
  expect(body.tasks.length).toBeGreaterThan(0);
  for (const task of body.tasks) {
    expect(Object.keys(task).sort()).toEqual(
      ["description", "icon", "id", "path", "routeTask", "title", "titleLang"].sort(),
    );
    for (const key of ["id", "title", "titleLang"]) expect(typeof task[key]).toBe("string");
    for (const key of ["description", "path", "routeTask", "icon"]) {
      expect(task[key] === null || typeof task[key] === "string", key).toBe(true);
    }
  }
  const finn = body.tasks.find((t: { routeTask: string | null }) => t.routeTask === "finn-bps");
  expect(finn?.path).toMatch(/^\/en\//);
});

test("tasks: 400 for an unknown language or parameter", async ({ request }) => {
  const body = await expectProblem(
    await request.get("/api/v1/tasks?lang=sv&q=x"),
    "invalid-parameter",
  );
  expect(body.errors.map((e: { parameter: string }) => e.parameter).sort()).toEqual(["lang", "q"]);
});

test("actors: 200 with companies and their handoff links", async ({ request }) => {
  const body = await expectJson(await request.get("/api/v1/actors"));
  expect(body.lang).toBe("nb");
  const ids = body.actors.map((a: { id: string }) => a.id);
  expect(ids).toEqual(expect.arrayContaining(["fjellinjen", "ferde", "vegfinans"]));
  const ferde = body.actors.find((a: { id: string }) => a.id === "ferde");
  expect(ferde).toMatchObject({ name: "Ferde", kind: "bps", handoffs: expect.any(Array) });
  expect(ferde).not.toHaveProperty("_id");
  for (const h of ferde.handoffs) expect(h.url).toMatch(/^https:\/\//);
});

test("actors: 400 for a repeated parameter", async ({ request }) => {
  await expectProblem(await request.get("/api/v1/actors?lang=en&lang=de"), "invalid-parameter");
});

test("route: 200 with the company for a postcode, as the wizard decides", async ({ request }) => {
  const body = await expectJson(await request.get("/api/v1/route?task=finn-bps&postnummer=5003"));
  expect(body).toMatchObject({
    task: "finn-bps",
    answers: [{ question: "postcode", parameter: "postnummer", value: "5003" }],
    result: {
      kind: "actor",
      reason: "bosted",
      actor: { id: "ferde", name: "Ferde", kind: "bps" },
      action: { purpose: "kontakt", url: expect.stringMatching(/^https:\/\//) },
    },
  });
  expect(body.notice).toMatch(/^Eksempeldata/);
});

test("route: 200 with the next question when an answer is missing", async ({ request }) => {
  const body = await expectJson(await request.get("/api/v1/route?task=faktura"));
  expect(body.result).toMatchObject({
    kind: "ask",
    question: "invoiceSender",
    parameter: "avsender",
  });
  expect(body.result.options).toContainEqual({ value: "vet-ikke", label: null });
});

test("route: 400 for a missing task, a bad postcode and an unknown parameter", async ({
  request,
}) => {
  const body = await expectProblem(
    await request.get("/api/v1/route?postnr=5003&postnummer=50"),
    "invalid-parameter",
  );
  expect(body.errors.map((e: { parameter: string }) => e.parameter).sort()).toEqual([
    "postnr",
    "postnummer",
    "task",
  ]);
  const rejected = await expectProblem(
    await request.get("/api/v1/route?task=kontakt&avtale=ja&utsteder=ferde"),
    "invalid-parameter",
  );
  expect(rejected.errors[0].parameter).toBe("utsteder");
});

test("toll-estimate: 200 for a supported pair, with sample-data label and NVDB attribution", async ({
  request,
}) => {
  const body = await expectJson(
    await request.get(
      "/api/v1/toll-estimate?fra=bergen-lufthavn&til=bergen-sentrum&dato=2026-12-07&tid=07:45",
    ),
  );
  expect(body).toMatchObject({
    from: { id: "bergen-lufthavn" },
    to: { id: "bergen-sentrum" },
    vehicle: "personbil",
    fuel: "fossil",
    currency: "NOK",
    departure: { date: "2026-12-07", time: "07:45" },
    withAgreement: { kroner: expect.any(Number) },
    withoutAgreement: { kroner: expect.any(Number) },
    source: { label: "Eksempeldata" },
  });
  expect(body.passages.length).toBeGreaterThan(0);
  expect(body.source.stations.attribution).toContain("Statens vegvesen");
  expect(body.source.stations.licence).toContain("NLOD");
});

test("toll-estimate: 400 for an unsupported pair and for bad input", async ({ request }) => {
  const unsupported = await expectProblem(
    await request.get("/api/v1/toll-estimate?fra=bergen-sentrum&til=oslo-sentrum"),
    "unsupported-route",
  );
  expect(unsupported.supportedRoutes).toContainEqual({
    from: "bergen-lufthavn",
    to: "bergen-sentrum",
  });
  const bad = await expectProblem(
    await request.get("/api/v1/toll-estimate?fra=hamar&dato=2026-13-01&drivstoff=diesel"),
    "invalid-parameter",
  );
  expect(bad.errors.map((e: { parameter: string }) => e.parameter).sort()).toEqual([
    "dato",
    "drivstoff",
    "til",
  ]);
});

test("CORS preflight is answered for any origin", async ({ request }) => {
  const response = await request.fetch("/api/v1/route", {
    method: "OPTIONS",
    headers: { origin: "https://example.org", "access-control-request-method": "GET" },
  });
  expect(response.status()).toBe(204);
  expect(response.headers()["access-control-allow-origin"]).toBe("*");
  expect(response.headers()["access-control-allow-methods"]).toContain("GET");
});
