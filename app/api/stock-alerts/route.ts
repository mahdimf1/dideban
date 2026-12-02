import { error, json, readJson } from "@/lib/api"
import { getDb } from "@/lib/db"
import { normalizePhone } from "@/lib/otp"
import { clientIp, rateLimit, tooMany } from "@/lib/rate-limit"

export const runtime = "nodejs"

export async function POST(req: Request) {
  const ip = clientIp(req)
  const limited = rateLimit(`alert:${ip ?? "global"}`, ip ? 20 : 300, 60 * 60_000)
  if (!limited.ok) return tooMany(limited.retryAfter)
  const b = await readJson(req)
  const productId = Number(b?.product_id)
  const phone = normalizePhone(b?.phone)
  if (!Number.isInteger(productId) || productId < 1) return error("کالا نامعتبر است.")
  if (!phone) return error("شماره موبایل معتبر نیست.")
  const db = getDb()
  const p = db.prepare("SELECT stock FROM products WHERE id = ?").get(productId) as { stock: number } | undefined
  if (!p) return error("کالا پیدا نشد.", 404)
  if (p.stock > 0) return error("این کالا هم‌اکنون موجود است.", 409)
  db.prepare("INSERT INTO stock_alerts (product_id, phone) VALUES (?, ?) ON CONFLICT(product_id, phone) DO UPDATE SET notified_at = NULL").run(productId, phone)
  return json({ ok: true }, 201)
}
