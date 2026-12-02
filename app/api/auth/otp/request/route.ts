import { error, json, readJson } from "@/lib/api"
import { normalizePhone, requestOtp } from "@/lib/otp"
import { clientIp, rateLimit, tooMany } from "@/lib/rate-limit"

export const runtime = "nodejs"

export async function POST(req: Request) {
  const body = await readJson<{ phone?: unknown }>(req)
  const phone = normalizePhone(body?.phone)
  if (!phone) return error("شماره موبایل معتبر نیست.")
  const ip = clientIp(req)
  const limited = rateLimit(`otp:ip:${ip ?? "global"}`, ip ? 10 : 200, 60 * 60_000)
  if (!limited.ok) return tooMany(limited.retryAfter)
  const result = await requestOtp(phone)
  if (result.ok) return json({ ok: true, expiresInSec: 120 }) // same answer whether or not the phone has an account
  if (result.status === 429) return tooMany(result.retryAfter)
  return error(result.error, result.status)
}
