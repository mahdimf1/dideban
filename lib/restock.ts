import type { DatabaseSync } from "node:sqlite"
import { sendSms } from "@/lib/sms"

/** Texts everyone waiting for this product. Marks a request as notified only when the SMS was really accepted. */
export async function notifyRestock(db: DatabaseSync, productId: number): Promise<number> {
  const rows = db
    .prepare("SELECT a.id, a.phone, p.name FROM stock_alerts a JOIN products p ON p.id = a.product_id WHERE a.product_id = ? AND a.notified_at IS NULL")
    .all(productId) as { id: number; phone: string; name: string }[]
  let sent = 0
  for (const r of rows) {
    const res = await sendSms(r.phone, `کالای «${r.name}» دوباره در دیدبان موجود شد.`)
    if (res.ok) {
      db.prepare("UPDATE stock_alerts SET notified_at = datetime('now') WHERE id = ?").run(r.id)
      sent += 1
    }
  }
  return sent
}
