import { json, likeTerm, pageParams, requirePermission } from "@/lib/api"
import { getDb } from "@/lib/db"

export const runtime = "nodejs"

export async function GET(req: Request) {
  const auth = requirePermission(req, "customers.read")
  if (auth instanceof Response) return auth
  const url = new URL(req.url)
  const { page, size, offset } = pageParams(url)
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 60)
  const role = url.searchParams.get("role")
  const where: string[] = []
  const args: (string | number)[] = []
  if (q) { where.push("(u.email LIKE ? ESCAPE '\\' OR u.phone LIKE ? ESCAPE '\\' OR u.name LIKE ? ESCAPE '\\')"); args.push(likeTerm(q), likeTerm(q), likeTerm(q)) }
  if (role) { where.push("u.role = ?"); args.push(role) }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : ""
  const db = getDb()
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM users u ${clause}`).get(...args) as { n: number }).n
  const items = db
    .prepare(
      `SELECT u.id, u.email, u.phone, u.name, u.role, u.created_at,
              (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS orders,
              (SELECT COALESCE(SUM(total_price), 0) FROM orders o WHERE o.user_id = u.id AND o.status IN ('paid','processing','shipped','delivered')) AS spent
       FROM users u ${clause} ORDER BY u.id DESC LIMIT ? OFFSET ?`,
    )
    .all(...args, size, offset)
  return json({ items, total, page, size })
}
