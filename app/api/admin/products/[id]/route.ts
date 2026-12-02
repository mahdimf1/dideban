import { cleanText, error, json, parseId, readJson, requireUser } from "@/lib/api"
import { getDb, type DbProduct } from "@/lib/db"
import { can } from "@/lib/permissions"
import { notifyRestock } from "@/lib/restock"
import { adjustStock } from "@/lib/stock"

export const runtime = "nodejs"

type Ctx = { params: Promise<{ id: string }> }

function row(db: ReturnType<typeof getDb>, id: number) {
  const r = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as DbProduct
  const extra = JSON.parse(r.payload || "{}") as Record<string, unknown>
  return { id: r.id, name: r.name, sku: r.sku, price: r.price, stock: r.stock, image_url: r.image_url, description: r.description, category: String(extra.category ?? ""), brand: String(extra.brand ?? ""), badge: String(extra.badge ?? ""), kind: String(extra.kind ?? "") }
}

export async function PATCH(req: Request, ctx: Ctx) {
  const auth = requireUser(req)
  if (auth instanceof Response) return auth
  const id = parseId((await ctx.params).id)
  if (!id) return error("شناسه نامعتبر است.")
  const b = await readJson(req)
  if (!b) return error("درخواست نامعتبر است.")
  const db = getDb()
  const current = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as DbProduct | undefined
  if (!current) return error("کالا پیدا نشد.", 404)

  const catalogFields = ["name", "price", "description", "image_url", "sku", "category", "brand", "badge"].some((k) => b[k] !== undefined)
  const stockFields = b.stock_delta !== undefined || b.stock_set !== undefined
  if (!catalogFields && !stockFields) return error("چیزی برای تغییر ارسال نشده است.")
  if (catalogFields && !can(auth.role, "products.write")) return error("Forbidden", 403)
  if (stockFields && !can(auth.role, "inventory.write")) return error("Forbidden", 403)

  // validate everything first, then write
  const name = b.name !== undefined ? cleanText(b.name, 200) : current.name
  const price = b.price !== undefined ? Number(b.price) : current.price
  if (name.length < 3) return error("نام کالا را وارد کنید.")
  if (!Number.isInteger(price) || price < 0 || price > 10_000_000_000) return error("قیمت نامعتبر است.")
  let delta = 0
  if (b.stock_delta !== undefined) delta = Number(b.stock_delta)
  if (b.stock_set !== undefined) delta = Number(b.stock_set) - current.stock
  if (!Number.isInteger(delta) || Math.abs(delta) > 1_000_000) return error("مقدار موجودی نامعتبر است.")
  if (stockFields && current.stock + delta < 0) return error("موجودی نمی‌تواند منفی شود.", 409)

  if (catalogFields) {
    const extra = JSON.parse(current.payload || "{}") as Record<string, unknown>
    for (const k of ["category", "brand", "badge"] as const) if (b[k] !== undefined) extra[k] = cleanText(b[k], 60)
    try {
      db.prepare("UPDATE products SET name = ?, price = ?, description = ?, image_url = ?, sku = ?, payload = ? WHERE id = ?").run(
        name, price,
        b.description !== undefined ? cleanText(b.description, 4000) : current.description,
        b.image_url !== undefined ? cleanText(b.image_url, 300) || null : current.image_url,
        b.sku !== undefined ? cleanText(b.sku, 60) || null : current.sku,
        JSON.stringify(extra), id,
      )
    } catch (err) {
      if (err instanceof Error && /UNIQUE/i.test(err.message)) return error("این کد کالا (SKU) قبلاً ثبت شده است.", 409)
      throw err
    }
  }
  if (stockFields && delta !== 0) {
    const r = adjustStock(db, id, delta, cleanText(b.reason, 40) || "manual", { userId: auth.sub, note: cleanText(b.note, 200) })
    if (!r.ok) return error("موجودی نمی‌تواند منفی شود.", 409)
    if (r.before === 0 && r.after > 0) await notifyRestock(db, id)
  }
  return json({ product: row(db, id) })
}

export async function DELETE(req: Request, ctx: Ctx) {
  const auth = requireUser(req)
  if (auth instanceof Response) return auth
  if (!can(auth.role, "products.write")) return error("Forbidden", 403)
  const id = parseId((await ctx.params).id)
  if (!id) return error("شناسه نامعتبر است.")
  const db = getDb()
  const used = (db.prepare("SELECT COUNT(*) AS n FROM order_items WHERE product_id = ?").get(id) as { n: number }).n
  if (used > 0) return error("این کالا در سفارش‌ها استفاده شده و قابل حذف نیست؛ موجودی را صفر کنید.", 409)
  db.exec("BEGIN")
  try {
    for (const t of ["stock_movements", "reviews", "questions", "stock_alerts"]) db.prepare(`DELETE FROM ${t} WHERE product_id = ?`).run(id)
    const r = db.prepare("DELETE FROM products WHERE id = ?").run(id)
    db.exec("COMMIT")
    return r.changes ? json({ ok: true }) : error("کالا پیدا نشد.", 404)
  } catch (err) {
    db.exec("ROLLBACK")
    throw err
  }
}
