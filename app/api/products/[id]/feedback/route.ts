import { cleanText, error, json, parseId, readJson, requireUser } from "@/lib/api"
import { getDb } from "@/lib/db"
import { rateLimit, tooMany } from "@/lib/rate-limit"

export const runtime = "nodejs"

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_req: Request, ctx: Ctx) {
  const id = parseId((await ctx.params).id)
  if (!id) return error("شناسه نامعتبر است.")
  const db = getDb()
  const reviews = db.prepare("SELECT id, name, rating, body, created_at FROM reviews WHERE product_id = ? AND status = 'approved' ORDER BY id DESC LIMIT 50").all(id)
  const questions = db.prepare("SELECT id, question, answer, created_at FROM questions WHERE product_id = ? AND status = 'approved' ORDER BY id DESC LIMIT 50").all(id)
  const agg = db.prepare("SELECT COUNT(*) AS n, COALESCE(AVG(rating), 0) AS avg FROM reviews WHERE product_id = ? AND status = 'approved'").get(id) as { n: number; avg: number }
  return json({ reviews, questions, rating: { count: agg.n, average: Math.round(agg.avg * 10) / 10 } })
}

/** Signed-in users only. Everything is held for moderation: nothing a visitor writes is published automatically. */
export async function POST(req: Request, ctx: Ctx) {
  const auth = requireUser(req)
  if (auth instanceof Response) return auth
  const id = parseId((await ctx.params).id)
  const b = await readJson(req)
  if (!id || !b) return error("درخواست نامعتبر است.")
  const limited = rateLimit(`feedback:${auth.sub}`, 5, 60 * 60_000)
  if (!limited.ok) return tooMany(limited.retryAfter)
  const db = getDb()
  if (!db.prepare("SELECT 1 FROM products WHERE id = ?").get(id)) return error("کالا پیدا نشد.", 404)
  const text = cleanText(b.text, 1500)
  if (text.length < 5) return error("متن را کامل‌تر بنویسید.")

  if (b.type === "review") {
    const rating = Number(b.rating)
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return error("امتیاز باید بین ۱ تا ۵ باشد.")
    const user = db.prepare("SELECT name, email FROM users WHERE id = ?").get(auth.sub) as { name: string; email: string }
    const name = cleanText(b.name, 40) || user.name || "کاربر"
    db.prepare("INSERT INTO reviews (product_id, user_id, name, rating, body) VALUES (?, ?, ?, ?, ?)").run(id, auth.sub, name, rating, text)
  } else if (b.type === "question") {
    db.prepare("INSERT INTO questions (product_id, user_id, question) VALUES (?, ?, ?)").run(id, auth.sub, text)
  } else {
    return error("نوع نامعتبر است.")
  }
  return json({ ok: true, pending: true }, 201)
}
