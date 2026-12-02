// A simple in-memory limit per client, enough for the prototype (one server process). Production
// puts BotID and a WAF in front (PLAN §6.9). The key is a hash-free IP string held only in memory
// for the window, never logged or stored.

export type RateLimitOptions = { limit: number; windowMs: number; now?: () => number };

export type RateLimitResult = { ok: true } | { ok: false; retryAfterS: number };

export function createRateLimiter({ limit, windowMs, now = Date.now }: RateLimitOptions) {
  const hits = new Map<string, number[]>();
  return {
    check(key: string): RateLimitResult {
      const t = now();
      const recent = (hits.get(key) ?? []).filter((at) => t - at < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        const oldest = recent[0] ?? t;
        return { ok: false, retryAfterS: Math.max(1, Math.ceil((oldest + windowMs - t) / 1000)) };
      }
      recent.push(t);
      hits.set(key, recent);
      // Forget idle clients so the map does not grow without bound.
      if (hits.size > 5000) {
        for (const [k, v] of hits) if (!v.some((at) => t - at < windowMs)) hits.delete(k);
      }
      return { ok: true };
    },
  };
}

/** The client address as the proxy in front reports it; «local» in development. */
export function clientKey(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    "local"
  );
}
