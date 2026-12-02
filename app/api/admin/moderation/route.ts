import { cleanText, error, json, readJson, requirePermission } from "@/lib/api"
import { getDb } from "@/lib/db"

export const runtime = "nodejs"

export async function GET(req: Request) {
  const auth = requirePermission(req, "reviews.moderate")
  if (auth instanceof Response) return auth
  const db = getDb()
  const reviews = db.prepare("SELECT r.id, r.product_id, p.name AS product, r.name, r.rating, r.body, r.status, r.created_at FROM reviews r JOIN products p ON p.id = r.product_id WHERE r.status = 'pending' ORDER BY r.id LIMIT 100").all()
  const questions = db.prepare("SELECT q.id, q.product_id, p.name AS product, q.question, q.answer, q.status, q.created_at FROM questions q JOIN products p ON p.id = q.product_id WHERE q.status = 'pending' ORDER BY q.id LIMIT 100").all()
  return json({ reviews, questions })
}

export async function PATCH(req: Request) {
  const auth = requirePermission(req, "reviews.moderate")
  if (auth instanceof Response) return auth
  const b = await readJson(req)
  const id = Number(b?.id)
  if (!b || !Number.isInteger(id) || (b.type !== "review" && b.type !== "question") || (b.status !== "approved" && b.status !== "rejected")) return error("درخواست نامعتبر است.")
  const db = getDb()
  if (b.type === "review") {
    const r = db.prepare("UPDATE reviews SET status = ? WHERE id = ?").run(b.status, id)
    return r.changes ? json({ ok: true }) : error("پیدا نشد.", 404)
  }
  const answer = cleanText(b.answer, 1500)
  if (b.status === "approved" && answer.length < 2) return error("برای انتشار پرسش، پاسخ بنویسید.")
  const r = db.prepare("UPDATE questions SET status = ?, answer = ? WHERE id = ?").run(b.status, answer || null, id)
  return r.changes ? json({ ok: true }) : error("پیدا نشد.", 404)
}
