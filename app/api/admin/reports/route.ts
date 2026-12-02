import { error, requireUser } from "@/lib/api"
import { toCsv } from "@/lib/csv"
import { getDb } from "@/lib/db"
import { can } from "@/lib/permissions"

export const runtime = "nodejs"

type Row = Record<string, string | number>

export async function GET(req: Request) {
  const auth = requireUser(req)
  if (auth instanceof Response) return auth
  const type = new URL(req.url).searchParams.get("type") ?? ""
  const db = getDb()
  const all = (sql: string) => (db.prepare(sql).all() as Row[]).map((r) => Object.values(r))
  const money = can(auth.role, "reports.read")
  const stock = money || can(auth.role, "products.read")
  let csv: string
  if (type === "sales" && money) {
    csv = toCsv(["order", "created_at", "email", "recipient", "province", "city", "status", "subtotal", "bundle_discount", "partner_discount", "coupon_discount", "shipping", "total", "payment", "tracking"],
      all("SELECT o.id, o.created_at, u.email, o.recipient_name, o.province, o.city, o.status, o.subtotal, o.bundle_discount, o.partner_discount, o.coupon_discount, o.shipping_price, o.total_price, o.payment_method, o.tracking_code FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.id DESC"))
  } else if (type === "customers" && money) {
    csv = toCsv(["id", "email", "phone", "name", "role", "created_at", "orders"], all("SELECT u.id, u.email, u.phone, u.name, u.role, u.created_at, (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS orders FROM users u ORDER BY u.id"))
  } else if (type === "inventory" && stock) {
    csv = toCsv(["id", "sku", "name", "price", "stock"], all("SELECT id, sku, name, price, stock FROM products ORDER BY id"))
  } else if (type === "movements" && stock) {
    csv = toCsv(["id", "created_at", "product_id", "name", "delta", "reason", "order_id", "note"], all("SELECT m.id, m.created_at, m.product_id, p.name, m.delta, m.reason, m.order_id, m.note FROM stock_movements m JOIN products p ON p.id = m.product_id ORDER BY m.id DESC"))
  } else {
    return error(["sales", "customers", "inventory", "movements"].includes(type) ? "Forbidden" : "نوع گزارش نامعتبر است.", ["sales", "customers", "inventory", "movements"].includes(type) ? 403 : 400)
  }
  return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${type}-${new Date().toISOString().slice(0, 10)}.csv"`, "cache-control": "no-store" } })
}
