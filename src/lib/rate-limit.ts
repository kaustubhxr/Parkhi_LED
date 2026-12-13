interface RateLimitBucket {
  timestamps: number[];
}

declare global {
  var __rateLimitStore: Map<string, RateLimitBucket> | undefined;
}

const store: Map<string, RateLimitBucket> =
  global.__rateLimitStore ?? new Map<string, RateLimitBucket>();

global.__rateLimitStore = store;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;

  // Periodic lightweight cleanup to keep memory bounded
  if (store.size > 2000) {
    for (const [entryKey, bucket] of store.entries()) {
      const fresh = bucket.timestamps.filter((t) => t > windowStart);
      if (fresh.length === 0) {
        store.delete(entryKey);
      } else {
        bucket.timestamps = fresh;
      }
    }
  }

  const bucket = store.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => t > windowStart);

  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    store.set(key, bucket);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  bucket.timestamps.push(now);
  store.set(key, bucket);

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - bucket.timestamps.length),
    retryAfterSeconds: 0,
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown-ip";
}
