/** Outcome of checking a single IP address against the rate limiter. */
export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/** Configuration options for createRateLimiter(). */
export interface RateLimiterOptions {
  /** Window duration in milliseconds. */
  windowMs: number;
  /** Maximum requests allowed per IP within one window. */
  maxRequests: number;
  /** Optional clock override for deterministic unit testing. */
  now?: () => number;
}

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS_BEFORE_PRUNE = 500;

/** Creates a lightweight, memory-bounded per-IP fixed-window rate limiter. */
export function createRateLimiter(options: RateLimiterOptions) {
  const { windowMs, maxRequests, now = () => Date.now() } = options;
  const buckets = new Map<string, Bucket>();

  function pruneExpired(currentTime: number): void {
    if (buckets.size < MAX_BUCKETS_BEFORE_PRUNE) return;
    for (const [key, bucket] of buckets.entries()) {
      if (bucket.resetAt <= currentTime) {
        buckets.delete(key);
      }
    }
  }

  function check(ip: string): RateLimitDecision {
    const currentTime = now();
    pruneExpired(currentTime);

    const key = ip || 'unknown';
    const existing = buckets.get(key);

    if (!existing || existing.resetAt <= currentTime) {
      buckets.set(key, { count: 1, resetAt: currentTime + windowMs });
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - 1),
        retryAfterSeconds: 0,
      };
    }

    if (existing.count >= maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - currentTime) / 1000));
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
      };
    }

    existing.count += 1;
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - existing.count),
      retryAfterSeconds: 0,
    };
  }

  function reset(): void {
    buckets.clear();
  }

  return { check, reset };
}
