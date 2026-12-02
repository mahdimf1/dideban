import { error, json, requireUser } from "@/lib/api"
import { getDb, type DbOrder } from "@/lib/db"
import { expireStaleOrders, transitionOrder } from "@/lib/orders"
import type { OrderStatus } from "@/lib/order-status"
import { isOrderStatus } from "@/lib/order-status"
import { can, canSetOrderStatus } from "@/lib/permissions"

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
  expireStaleOrders(db)
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as DbOrder | undefined
  if (!order) return error("Not found", 404)

  if (!can(auth.role, "orders.read") && order.user_id !== auth.sub) {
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

  console.log("[orders] get", orderId, "by user", auth.sub)
  return json({ order, items })
}

/**
 * Change an order's status.
 *  - admin: any allowed transition (see lib/order-status.ts)
 *  - owner: may only cancel their own order while it is still unpaid
 * Cancelling/expiring releases the reserved stock atomically.
 */
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = requireUser(req)
  if (auth instanceof Response) return auth

  const { id } = await ctx.params
  const orderId = Number(id)
  if (!Number.isInteger(orderId)) return error("Invalid id")

  let body: { status?: unknown; carrier?: unknown; tracking_code?: unknown }
  try {
    body = await req.json()
  } catch {
    return error("Invalid JSON")
  }
  const hasShipping = body.carrier !== undefined || body.tracking_code !== undefined
  if (body.status === undefined && !hasShipping) return error("وضعیت یا اطلاعات ارسال را بفرستید.")
  if (body.status !== undefined && !isOrderStatus(body.status)) return error("وضعیت نامعتبر است.")

  const db = getDb()
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as DbOrder | undefined
  // Same answer for "missing" and "someone else's" so ids cannot be probed.
  const staff = can(auth.role, "orders.read")
  if (!order || (!staff && order.user_id !== auth.sub)) return error("Not found", 404)

  if (hasShipping) {
    if (!can(auth.role, "orders.ship")) return error("دسترسی لازم برای ثبت اطلاعات ارسال را ندارید.", 403)
    const carrier = typeof body.carrier === "string" ? body.carrier.trim().slice(0, 40) : order.carrier
    const tracking = typeof body.tracking_code === "string" ? body.tracking_code.trim().slice(0, 60) : order.tracking_code
    db.prepare("UPDATE orders SET carrier = ?, tracking_code = ?, updated_at = datetime('now') WHERE id = ?").run(carrier, tracking, orderId)
  }

  if (body.status !== undefined) {
    const status = body.status as OrderStatus
    const ownerCancel = order.user_id === auth.sub && status === "cancelled" && order.status === "pending"
    if (!ownerCancel && !canSetOrderStatus(auth.role, status)) {
      return error("دسترسی لازم برای این تغییر وضعیت را ندارید.", 403)
    }
    const result = transitionOrder(db, orderId, status)
    if (!result.ok) {
      return error(result.reason === "invalid" ? "این تغییر وضعیت مجاز نیست." : "وضعیت سفارش تغییر کرده است؛ صفحه را تازه کنید.", 409)
    }
    console.log("[orders] status", orderId, "->", status, "by user", auth.sub)
  }
  const updated = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as DbOrder
  return json({ order: updated })
}
