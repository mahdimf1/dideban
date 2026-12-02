import { json, pageParams, requirePermission } from "@/lib/api"
import { getDb } from "@/lib/db"

export const runtime = "nodejs"

export async function GET(req: Request) {
  const auth = requirePermission(req, "products.read")
  if (auth instanceof Response) return auth
  const { size, offset } = pageParams(new URL(req.url), 100)
  const items = getDb()
    .prepare("SELECT m.id, m.product_id, p.name, m.delta, m.reason, m.order_id, m.note, m.created_at, u.email AS by_email FROM stock_movements m JOIN products p ON p.id = m.product_id LEFT JOIN users u ON u.id = m.user_id ORDER BY m.id DESC LIMIT ? OFFSET ?")
    .all(size, offset)
  return json({ items })
}
