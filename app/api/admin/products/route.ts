import { cleanText, error, json, likeTerm, pageParams, readJson, requirePermission } from "@/lib/api"
import { productKindImages } from "@/lib/catalog-meta"
import { getDb, type DbProduct } from "@/lib/db"
import { LOW_STOCK } from "@/lib/low-stock"
import { recordMovement } from "@/lib/stock"

export const runtime = "nodejs"

export async function GET(req: Request) {
  const auth = requirePermission(req, "products.read")
  if (auth instanceof Response) return auth
  const url = new URL(req.url)
  const { page, size, offset } = pageParams(url, 100)
  const where: string[] = []
  const args: (string | number)[] = []
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 60)
  if (q) { where.push("(name LIKE ? ESCAPE '\\' OR sku LIKE ? ESCAPE '\\')"); args.push(likeTerm(q), likeTerm(q)) }
  if (url.searchParams.get("low") === "1") { where.push("stock <= ?"); args.push(LOW_STOCK) }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : ""
  const db = getDb()
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM products ${clause}`).get(...args) as { n: number }).n
  const rows = db.prepare(`SELECT * FROM products ${clause} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...args, size, offset) as DbProduct[]
  return json({ items: rows.map(adminProductRow), total, page, size, lowThreshold: LOW_STOCK })
}

function adminProductRow(row: DbProduct) {
  const extra = JSON.parse(row.payload || "{}") as Record<string, unknown>
  return {
    id: row.id, name: row.name, sku: row.sku, price: row.price, stock: row.stock, image_url: row.image_url, description: row.description,
    category: String(extra.category ?? ""), brand: String(extra.brand ?? ""), badge: String(extra.badge ?? ""), kind: String(extra.kind ?? ""),
  }
}

export async function POST(req: Request) {
  const auth = requirePermission(req, "products.write")
  if (auth instanceof Response) return auth
  const b = await readJson(req)
  if (!b) return error("درخواست نامعتبر است.")
  const name = cleanText(b.name, 200)
  const price = Number(b.price)
  const stock = Number(b.stock ?? 0)
  const kind = typeof b.kind === "string" && b.kind in productKindImages ? b.kind : "bullet"
  if (name.length < 3) return error("نام کالا را وارد کنید.")
  if (!Number.isInteger(price) || price < 0 || price > 10_000_000_000) return error("قیمت نامعتبر است.")
  if (!Number.isInteger(stock) || stock < 0 || stock > 1_000_000) return error("موجودی نامعتبر است.")
  const sku = cleanText(b.sku, 60) || null
  const payload = { category: cleanText(b.category, 60), brand: cleanText(b.brand, 60), badge: cleanText(b.badge, 30) || "جدید", kind, color: "#eef3f7", specs: cleanText(b.specs, 200) }
  const db = getDb()
  try {
    const r = db
      .prepare("INSERT INTO products (name, description, price, stock, image_url, sku, payload) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(name, cleanText(b.description, 4000), price, stock, cleanText(b.image_url, 300) || null, sku, JSON.stringify(payload))
    const id = Number(r.lastInsertRowid)
    if (stock > 0) recordMovement(db, id, stock, "initial", undefined, auth.sub)
    return json({ product: adminProductRow(db.prepare("SELECT * FROM products WHERE id = ?").get(id) as DbProduct) }, 201)
  } catch (err) {
    if (err instanceof Error && /UNIQUE/i.test(err.message)) return error("این کد کالا (SKU) قبلاً ثبت شده است.", 409)
    throw err
  }
}
