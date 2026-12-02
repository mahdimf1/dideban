// In-memory limiter: correct for ONE server process (the current Docker setup).
// If you ever run several instances, move this to Redis or the database.

type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()
const MAX_BUCKETS = 10_000

export type LimitResult = { ok: true } | { ok: false; retryAfter: number }

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): LimitResult {
  if (buckets.size > MAX_BUCKETS) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k)
    if (buckets.size > MAX_BUCKETS) buckets.clear() // under attack: fail open on memory, never grow unbounded
  }
  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true }
  }
  if (bucket.count >= limit) return { ok: false, retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) }
  bucket.count += 1
  return { ok: true }
}

export function resetRateLimit(key: string) {
  buckets.delete(key)
}

/**
 * Client IP, but ONLY when TRUST_PROXY=1 (i.e. a reverse proxy such as Caddy/Nginx sets X-Forwarded-For).
 * Without a trusted proxy the header is attacker-controlled, so we return null and callers use
 * identity-based keys (e.g. the e-mail being attacked) instead.
 */
export function clientIp(req: Request): string | null {
  if (process.env.TRUST_PROXY !== "1") return null
  const forwarded = req.headers.get("x-forwarded-for")
  const first = forwarded?.split(",")[0]?.trim()
  return first || req.headers.get("x-real-ip") || null
}

export function tooMany(retryAfter: number) {
  return Response.json(
    { error: "تعداد تلاش‌ها زیاد است. کمی بعد دوباره امتحان کنید." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  )
}
