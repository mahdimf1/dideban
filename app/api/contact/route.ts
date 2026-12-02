import { cleanText, error, json, readJson } from "@/lib/api"
import { getDb } from "@/lib/db"
import { normalizePhone } from "@/lib/otp"
import { clientIp, rateLimit, tooMany } from "@/lib/rate-limit"

export const runtime = "nodejs"

export async function POST(req: Request) {
  const ip = clientIp(req)
  const limited = rateLimit(`contact:${ip ?? "global"}`, ip ? 5 : 100, 60 * 60_000)
  if (!limited.ok) return tooMany(limited.retryAfter)
  const b = await readJson(req)
  const name = cleanText(b?.name, 80)
  const phone = normalizePhone(b?.phone)
  const message = cleanText(b?.message, 2000)
  if (name.length < 3) return error("نام را وارد کنید.")
  if (!phone) return error("شماره موبایل معتبر نیست.")
  if (message.length < 10) return error("پیام را کامل‌تر بنویسید.")
  getDb().prepare("INSERT INTO contact_messages (name, phone, message) VALUES (?, ?, ?)").run(name, phone, message)
  return json({ ok: true }, 201)
}
