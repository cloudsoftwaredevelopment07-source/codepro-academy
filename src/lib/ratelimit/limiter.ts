import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { getUpstashConfig } from "@/lib/env";

type LimitResult = {
  success: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

const memoryBuckets = new Map<string, number[]>();

function memoryLimit(key: string, limit: number, windowMs: number): LimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;
  const hits = (memoryBuckets.get(key) ?? []).filter((stamp) => stamp > windowStart);
  if (hits.length >= limit) {
    const oldest = hits[0] ?? now;
    memoryBuckets.set(key, hits);
    return {
      success: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
    };
  }
  hits.push(now);
  memoryBuckets.set(key, hits);
  return { success: true, remaining: limit - hits.length, retryAfterSeconds: 0 };
}

let executeMinute: Ratelimit | null = null;
let executeHour: Ratelimit | null = null;
let submitMinute: Ratelimit | null = null;

function getRedisLimiters() {
  const config = getUpstashConfig();
  if (!config) return null;
  const redis = new Redis({ url: config.url, token: config.token });
  executeMinute ??= new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(15, "1 m"),
    prefix: "codepro:execute:m",
  });
  executeHour ??= new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, "1 h"),
    prefix: "codepro:execute:h",
  });
  submitMinute ??= new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "1 m"),
    prefix: "codepro:submit:m",
  });
  return { executeMinute, executeHour, submitMinute };
}

export async function limitExecute(userId: string): Promise<LimitResult> {
  const limiters = getRedisLimiters();
  if (!limiters) {
    console.info(
      JSON.stringify({
        level: "warn",
        event: "ratelimit_memory_fallback",
        reason: "missing_upstash_env",
      }),
    );
    const minute = memoryLimit(`execute:m:${userId}`, 15, 60_000);
    if (!minute.success) return minute;
    return memoryLimit(`execute:h:${userId}`, 60, 3_600_000);
  }

  const minute = await limiters.executeMinute.limit(userId);
  if (!minute.success) {
    return {
      success: false,
      remaining: minute.remaining,
      retryAfterSeconds: Math.max(1, Math.ceil((minute.reset - Date.now()) / 1000)),
    };
  }
  const hour = await limiters.executeHour.limit(userId);
  return {
    success: hour.success,
    remaining: hour.remaining,
    retryAfterSeconds: hour.success ? 0 : Math.max(1, Math.ceil((hour.reset - Date.now()) / 1000)),
  };
}

export async function limitSubmit(userId: string): Promise<LimitResult> {
  const limiters = getRedisLimiters();
  if (!limiters) {
    console.info(
      JSON.stringify({
        level: "warn",
        event: "ratelimit_memory_fallback",
        reason: "missing_upstash_env",
      }),
    );
    return memoryLimit(`submit:m:${userId}`, 10, 60_000);
  }
  const minute = await limiters.submitMinute.limit(userId);
  return {
    success: minute.success,
    remaining: minute.remaining,
    retryAfterSeconds: minute.success ? 0 : Math.max(1, Math.ceil((minute.reset - Date.now()) / 1000)),
  };
}

export function resetMemoryLimiter(): void {
  memoryBuckets.clear();
}
