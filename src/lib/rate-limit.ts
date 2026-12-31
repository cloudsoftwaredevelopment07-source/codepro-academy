import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { getUpstashConfig } from "@/lib/env";

interface MemoryBucket {
  count: number;
  resetAt: number;
}

const memoryBuckets = new Map<string, MemoryBucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetMs: number;
}

let cachedUpstash: Ratelimit | null | undefined;

function getUpstashRatelimit(): Ratelimit | null {
  if (cachedUpstash !== undefined) return cachedUpstash;
  const cfg = getUpstashConfig();
  if (!cfg) {
    cachedUpstash = null;
    return null;
  }
  const redis = new Redis({ url: cfg.url, token: cfg.token });
  cachedUpstash = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(25, "60 s"),
    analytics: false,
    prefix: "codepro:rl",
  });
  return cachedUpstash;
}

export async function checkRateLimit(
  identifier: string,
  limit = 25,
  windowMs = 60_000,
): Promise<RateLimitResult> {
  const upstash = getUpstashRatelimit();
  if (upstash) {
    try {
      const res = await upstash.limit(identifier);
      return {
        allowed: res.success,
        remaining: res.remaining,
        resetMs: Math.max(0, res.reset - Date.now()),
      };
    } catch {
      // Fallback limpio a memoria si Redis temporalmente no responde
    }
  }

  const now = Date.now();
  const bucket = memoryBuckets.get(identifier);
  if (!bucket || now >= bucket.resetAt) {
    memoryBuckets.set(identifier, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetMs: windowMs };
  }

  if (bucket.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetMs: Math.max(0, bucket.resetAt - now),
    };
  }

  bucket.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - bucket.count),
    resetMs: Math.max(0, bucket.resetAt - now),
  };
}
