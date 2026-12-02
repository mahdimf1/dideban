import type { DatabaseSync } from "node:sqlite"

export type StockChange = { ok: true; before: number; after: number } | { ok: false; reason: "not_found" | "negative" }

/** Single entry point for manual stock changes: updates the shelf AND writes an audit row, atomically. */
export function adjustStock(
  db: DatabaseSync,
  productId: number,
  delta: number,
  reason: string,
  meta: { userId?: number; orderId?: number; note?: string } = {},
): StockChange {
  db.exec("BEGIN")
  try {
    const row = db.prepare("SELECT stock FROM products WHERE id = ?").get(productId) as { stock: number } | undefined
    if (!row) {
      db.exec("ROLLBACK")
      return { ok: false, reason: "not_found" }
    }
    if (row.stock + delta < 0) {
      db.exec("ROLLBACK")
      return { ok: false, reason: "negative" }
    }
    db.prepare("UPDATE products SET stock = stock + ? WHERE id = ?").run(delta, productId)
    db.prepare("INSERT INTO stock_movements (product_id, delta, reason, order_id, user_id, note) VALUES (?, ?, ?, ?, ?, ?)").run(
      productId, delta, reason, meta.orderId ?? null, meta.userId ?? null, meta.note ?? "",
    )
    db.exec("COMMIT")
    return { ok: true, before: row.stock, after: row.stock + delta }
  } catch (err) {
    db.exec("ROLLBACK")
    throw err
  }
}

export function recordMovement(db: DatabaseSync, productId: number, delta: number, reason: string, orderId?: number, userId?: number) {
  db.prepare("INSERT INTO stock_movements (product_id, delta, reason, order_id, user_id) VALUES (?, ?, ?, ?, ?)").run(
    productId, delta, reason, orderId ?? null, userId ?? null,
  )
}
