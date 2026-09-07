/**
 * Lightweight in-memory sliding-window rate limiter.
 *
 * Suitable for single-instance deployments (the default for `next start`
 * on one node). For multi-instance/serverless deploys swap this for a
 * shared store (Redis, Upstash, DB) — the interface stays the same.
 */

interface RateLimitResult {
  ok: boolean;
  retryAfter: number; // seconds until the window resets when limited
}

const globalStore = globalThis as unknown as { __rateLimiter?: Map<string, number[]> };
const store = (globalStore.__rateLimiter ??= new Map<string, number[]>());

export function rateLimit(options: {
  ip: string;
  identifier?: string;
  limit?: number;
  windowMs?: number;
}): RateLimitResult {
  const { ip, identifier = "global", limit = 60, windowMs = 60_000 } = options;
  const key = `${identifier}:${ip}`;
  const now = Date.now();
  const windowStart = now - windowMs;

  const timestamps = (store.get(key) ?? []).filter((t) => t > windowStart);

  if (timestamps.length >= limit) {
    const resetAt = Math.min(...timestamps) + windowMs;
    store.set(key, timestamps);
    return {
      ok: false,
      retryAfter: Math.max(1, Math.ceil((resetAt - now) / 1000)),
    };
  }

  timestamps.push(now);
  store.set(key, timestamps);
  return { ok: true, retryAfter: 0 };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

export const RATE_LIMITS = {
  reads: { identifier: "reads", limit: 120, windowMs: 60_000 },
  mutations: { identifier: "mutations", limit: 20, windowMs: 60_000 },
  auth: { identifier: "auth", limit: 10, windowMs: 60_000 },
} as const;