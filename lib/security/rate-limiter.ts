import { NextRequest, NextResponse } from "next/server";

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

class MemoryRateLimiter {
  private cache: Map<string, RateLimitEntry> = new Map();

  /**
   * Checks if a request exceeds the specified rate limit
   * @param key Unique key (e.g. client IP + route identifier)
   * @param limit Maximum allowed requests within window
   * @param windowMs Window duration in milliseconds (default: 60s)
   */
  public check(
    key: string,
    limit: number = 60,
    windowMs: number = 60000
  ): { allowed: boolean; remaining: number; resetTime: number } {
    const now = Date.now();
    const entry = this.cache.get(key);

    // Clean up expired entry
    if (!entry || now > entry.resetTime) {
      const resetTime = now + windowMs;
      this.cache.set(key, { count: 1, resetTime });
      return { allowed: true, remaining: limit - 1, resetTime };
    }

    if (entry.count >= limit) {
      return { allowed: false, remaining: 0, resetTime: entry.resetTime };
    }

    entry.count += 1;
    this.cache.set(key, entry);
    return { allowed: true, remaining: limit - entry.count, resetTime: entry.resetTime };
  }

  /**
   * Prune expired entries periodically to prevent memory bloat
   */
  public cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.resetTime) {
        this.cache.delete(key);
      }
    }
  }
}

export const rateLimiter = new MemoryRateLimiter();

/**
 * Helper to extract IP address safely from NextRequest
 */
export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const realIp = req.headers.get("x-real-ip");
  return forwarded ? forwarded.split(",")[0].trim() : realIp || "127.0.0.1";
}

/**
 * Enforces rate limiting on a NextRequest handler
 */
export function enforceRateLimit(
  req: NextRequest,
  routePrefix: string,
  limit: number = 60,
  windowMs: number = 60000
): { allowed: boolean; response?: NextResponse } {
  const ip = getClientIp(req);
  const key = `${routePrefix}:${ip}`;
  const result = rateLimiter.check(key, limit, windowMs);

  if (!result.allowed) {
    const retryAfter = Math.ceil((result.resetTime - Date.now()) / 1000);
    return {
      allowed: false,
      response: NextResponse.json(
        {
          success: false,
          error: "Too Many Requests. Rate limit exceeded, please try again later.",
          retryAfterSeconds: retryAfter,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfter),
            "X-RateLimit-Limit": String(limit),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(Math.ceil(result.resetTime / 1000)),
          },
        }
      ),
    };
  }

  return { allowed: true };
}
