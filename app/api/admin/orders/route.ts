import { json, likeTerm, pageParams, requirePermission } from "@/lib/api"
import { getDb } from "@/lib/db"
import { expireStaleOrders } from "@/lib/orders"
import { isOrderStatus } from "@/lib/order-status"

export const runtime = "nodejs"

export async function GET(req: Request) {
  const auth = requirePermission(req, "orders.read")
  if (auth instanceof Response) return auth
  const db = getDb()
  expireStaleOrders(db)
  const url = new URL(req.url)
  const { page, size, offset } = pageParams(url)
  const where: string[] = []
  const args: (string | number)[] = []
  const status = url.searchParams.get("status")
  if (status && isOrderStatus(status)) { where.push("o.status = ?"); args.push(status) }
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 60)
  if (q) {
    const idMatch = /^(?:DB-)?(\d{1,9})$/i.exec(q)
    where.push(`(${idMatch ? "o.id = ? OR " : ""}u.email LIKE ? ESCAPE '\\' OR o.recipient_name LIKE ? ESCAPE '\\' OR o.recipient_phone LIKE ? ESCAPE '\\' OR o.tracking_code LIKE ? ESCAPE '\\')`)
    if (idMatch) args.push(Number(idMatch[1]))
    args.push(likeTerm(q), likeTerm(q), likeTerm(q), likeTerm(q))
  }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : ""
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM orders o JOIN users u ON u.id = o.user_id ${clause}`).get(...args) as { n: number }).n
  const items = db
    .prepare(
      `SELECT o.id, o.total_price, o.status, o.created_at, o.recipient_name, o.recipient_phone, o.province, o.city, o.address, o.payment_method, o.shipping_method,
              o.carrier, o.tracking_code, o.coupon, o.bundle_discount, o.partner_discount, o.coupon_discount, o.shipping_price, u.email
       FROM orders o JOIN users u ON u.id = o.user_id ${clause} ORDER BY o.id DESC LIMIT ? OFFSET ?`,
    )
    .all(...args, size, offset)
  return json({ items, total, page, size })
}
