import {
  type AssistantEvent,
  assistantRequestSchema,
  encodeEvent,
  type RunStats,
  runAssistant,
  serverStrings,
} from "@autopass/assistant";
import { AssistantNotConfiguredError, assistantModelFromEnv } from "@autopass/assistant/server";
import { loadAssistantContent } from "@/assistant/content";
import { clientKey, createRateLimiter } from "@/assistant/rate-limit";

// Opsjon 2, the assistant (PLAN §6.9, K42/K43). The browser sends the whole conversation with
// every question; nothing is stored here. The answer streams back as server-sent events, one JSON
// object per `data:` line (see @autopass/assistant/protocol). Logged: counts, timings and the stop
// reason. Never the question, the answer or the client address.
// Prototype: the model runs on the Anthropic API. Production uses an EU deployment (D-14) behind
// the same AssistantModel interface.

export const maxDuration = 60;

/** Whole answer, tool rounds included. */
const TIMEOUT_MS = 45_000;
const MAX_BODY_BYTES = 24_000;
const perMinute = createRateLimiter({ limit: 8, windowMs: 60_000 });
const perHour = createRateLimiter({ limit: 80, windowMs: 3_600_000 });

const json = (status: number, message: string, headers: Record<string, string> = {}) =>
  Response.json({ error: message }, { status, headers });

export async function POST(request: Request) {
  // Only our own pages may call it (a cross-site form or script would spend our quota).
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return json(403, "Forbidden");
  }
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return json(413, "Too large");

  const body = assistantRequestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return json(400, "Invalid request");
  const s = serverStrings(body.data.locale);

  const key = clientKey(request.headers);
  for (const limiter of [perMinute, perHour]) {
    const result = limiter.check(key);
    if (!result.ok) {
      return json(429, s.busy, { "Retry-After": String(result.retryAfterS) });
    }
  }

  let model: ReturnType<typeof assistantModelFromEnv>;
  try {
    model = assistantModelFromEnv();
  } catch (e) {
    if (e instanceof AssistantNotConfiguredError) return json(501, s.notConfigured);
    throw e;
  }

  const abort = new AbortController();
  const signal = AbortSignal.any([request.signal, abort.signal, AbortSignal.timeout(TIMEOUT_MS)]);
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let open = true;
      const emit = (event: AssistantEvent) => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(encodeEvent(event)));
        } catch {
          open = false;
        }
      };
      const started = Date.now();
      try {
        const content = await loadAssistantContent(body.data.locale);
        const stats: RunStats = await runAssistant({
          model,
          ports: content.ports,
          corpus: content.corpus,
          request: body.data,
          emit,
          signal,
        });
        console.info("assistant", { model: model.model, ...stats });
      } catch (e) {
        const aborted = signal.aborted;
        console.warn("assistant failed", {
          error: e instanceof Error ? e.name : typeof e,
          aborted,
          latencyMs: Date.now() - started,
        });
        if (!aborted || !request.signal.aborted) emit({ type: "error", message: s.error });
      } finally {
        open = false;
        try {
          controller.close();
        } catch {
          // Already closed by the client.
        }
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
