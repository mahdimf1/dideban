import type { DatabaseSync } from "node:sqlite"
import { RELEASES_STOCK, TRANSITIONS, type OrderStatus } from "@/lib/order-status"
import { recordMovement } from "@/lib/stock"

export type TransitionResult = { ok: true } | { ok: false; reason: "not_found" | "invalid" | "conflict" }

/**
 * Moves an order to a new status atomically. The UPDATE is guarded by the status we read,
 * so two concurrent cancellations cannot both release the stock.
 */
export function transitionOrder(db: DatabaseSync, orderId: number, to: OrderStatus): TransitionResult {
  db.exec("BEGIN")
  try {
    const row = db.prepare("SELECT status FROM orders WHERE id = ?").get(orderId) as { status: string } | undefined
    if (!row) {
      db.exec("ROLLBACK")
      return { ok: false, reason: "not_found" }
    }
    const from = row.status as OrderStatus
    if (!(TRANSITIONS[from] ?? []).includes(to)) {
      db.exec("ROLLBACK")
      return { ok: false, reason: "invalid" }
    }
    const changed = db
      .prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ? AND status = ?")
      .run(to, orderId, from).changes
    if (changed !== 1) {
      db.exec("ROLLBACK")
      return { ok: false, reason: "conflict" }
    }
    if (RELEASES_STOCK.includes(to)) {
      const items = db.prepare("SELECT product_id, SUM(quantity) AS qty FROM order_items WHERE order_id = ? GROUP BY product_id").all(orderId) as { product_id: number; qty: number }[]
      for (const it of items) recordMovement(db, it.product_id, it.qty, `order_${to}`, orderId)
      db.prepare(
        `UPDATE products SET stock = stock + (SELECT COALESCE(SUM(quantity), 0) FROM order_items WHERE order_id = ? AND product_id = products.id)
         WHERE id IN (SELECT product_id FROM order_items WHERE order_id = ?)`,
      ).run(orderId, orderId)
    }
    db.exec("COMMIT")
    return { ok: true }
  } catch (err) {
    db.exec("ROLLBACK")
    throw err
  }
}

export function pendingTtlMinutes(): number {
  const n = Number(process.env.ORDER_PENDING_TTL_MIN)
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 60
}

/** Expires unpaid orders older than the TTL and releases their stock. Cheap; call before reading/creating orders. */
export function expireStaleOrders(db: DatabaseSync): number {
  const ids = db
    .prepare("SELECT id FROM orders WHERE status = 'pending' AND created_at < datetime('now', ?)")
    .all(`-${pendingTtlMinutes()} minutes`) as { id: number }[]
  let expired = 0
  for (const { id } of ids) {
    if (transitionOrder(db, id, "expired").ok) expired += 1
  }
  return expired
}
