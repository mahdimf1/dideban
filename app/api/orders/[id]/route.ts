import { error, json, requireUser } from "@/lib/api"
import { getDb, type DbOrder } from "@/lib/db"

export const runtime = "nodejs"

type ItemRow = {
  id: number
  order_id: number
  product_id: number
  quantity: number
  price_at_time: number
  name: string
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = requireUser(req)
  if (auth instanceof Response) return auth

  const { id } = await ctx.params
  const orderId = Number(id)
  if (!Number.isInteger(orderId)) return error("Invalid id")

  const db = getDb()
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as DbOrder | undefined
  if (!order) return error("Not found", 404)

  if (auth.role !== "admin" && order.user_id !== auth.sub) {
    return error("Forbidden", 403)
  }

  const items = db
    .prepare(
      `SELECT oi.*, p.name
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?`,
    )
    .all(orderId) as ItemRow[]

  console.log("[orders] get", orderId, "by", auth.email)
  return json({ order, items })
}
