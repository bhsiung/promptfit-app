/**
 * Rate Limiter — simple in-memory sliding-window rate limiter.
 *
 * Extracted from worker/index.ts so it can be tested independently
 * and reused across endpoints (feedback, chat, auth login).
 */

/** Default window: 1 hour */
export const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

/** Max stale entries before GC sweep */
const GC_THRESHOLD = 100;

export type RateLimitChecker = (key: string) => boolean;

/**
 * Create a rate limiter that allows `max` requests per `windowMs` per key.
 * Returns true if the request should be BLOCKED (over limit).
 */
export function createRateLimiter(
  max: number,
  windowMs: number = RATE_LIMIT_WINDOW_MS,
): RateLimitChecker {
  const map = new Map<string, { count: number; resetAt: number }>();

  return (key: string): boolean => {
    const now = Date.now();
    const entry = map.get(key);

    if (!entry || now > entry.resetAt) {
      // GC stale entries when map gets large
      if (map.size > GC_THRESHOLD) {
        for (const [k, v] of map) {
          if (now > v.resetAt) map.delete(k);
        }
      }
      map.set(key, { count: 1, resetAt: now + windowMs });
      return false; // allowed
    }

    entry.count++;
    return entry.count > max; // blocked if over max
  };
}
