import { json, requirePermission } from "@/lib/api"
import { getDb } from "@/lib/db"
import { LOW_STOCK } from "@/lib/low-stock"

export const runtime = "nodejs"

const REVENUE = "('paid','processing','shipped','delivered')"

export async function GET(req: Request) {
  const auth = requirePermission(req, "stats.read")
  if (auth instanceof Response) return auth
  const db = getDb()
  const one = <T,>(sql: string, ...args: (string | number)[]) => db.prepare(sql).get(...args) as T

  const window = (from: string, to: string) =>
    one<{ rev: number; n: number }>(
      `SELECT COALESCE(SUM(total_price), 0) AS rev, COUNT(*) AS n FROM orders WHERE status IN ${REVENUE} AND created_at >= datetime('now', '${from}') AND created_at < datetime('now', '${to}')`,
    )
  const cur = window("-30 days", "+1 day")
  const prev = window("-60 days", "-30 days")
  const newCustomers = (from: string, to: string) =>
    one<{ n: number }>(`SELECT COUNT(*) AS n FROM users WHERE role = 'user' AND created_at >= datetime('now', '${from}') AND created_at < datetime('now', '${to}')`).n

  const byDay = db
    .prepare(`SELECT date(created_at) AS d, COALESCE(SUM(total_price), 0) AS rev FROM orders WHERE status IN ${REVENUE} AND created_at >= datetime('now', '-29 days', 'start of day') GROUP BY d`)
    .all() as { d: string; rev: number }[]
  const map = new Map(byDay.map((r) => [r.d, r.rev]))
  const series: { date: string; revenue: number }[] = []
  for (let i = 29; i >= 0; i--) {
    const date = new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10)
    series.push({ date, revenue: map.get(date) ?? 0 })
  }

  const statusCounts = Object.fromEntries(
    (db.prepare("SELECT status, COUNT(*) AS n FROM orders GROUP BY status").all() as { status: string; n: number }[]).map((r) => [r.status, r.n]),
  )
  const lowItems = db.prepare("SELECT id, name, sku, stock FROM products WHERE stock <= ? ORDER BY stock, id LIMIT 8").all(LOW_STOCK)
  const recent = db
    .prepare("SELECT o.id, o.total_price, o.status, o.created_at, o.recipient_name, u.email FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.id DESC LIMIT 6")
    .all()

  return json({
    revenue: { cur: cur.rev, prev: prev.rev },
    orders: { cur: cur.n, prev: prev.n },
    aov: cur.n ? Math.round(cur.rev / cur.n) : 0,
    customers: { cur: newCustomers("-30 days", "+1 day"), prev: newCustomers("-60 days", "-30 days") },
    statusCounts,
    series,
    lowStock: { threshold: LOW_STOCK, count: one<{ n: number }>("SELECT COUNT(*) AS n FROM products WHERE stock <= ?", LOW_STOCK).n, items: lowItems },
    recent,
  })
}
