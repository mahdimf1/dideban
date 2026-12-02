import { error, json } from "@/lib/api"
import { getDb, productToJson, type DbProduct } from "@/lib/db"

export const runtime = "nodejs"

export async function GET(req: Request) {
  const url = new URL(req.url)
  const page = Math.max(1, Number(url.searchParams.get("page") || 1) || 1)
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit") || 20) || 20))
  const offset = (page - 1) * limit

  const db = getDb()

  // /api/products?ids=1,2,3 : full records for specific products (used by the compare page).
  const idsParam = url.searchParams.get("ids")
  if (idsParam !== null) {
    const ids = [...new Set(idsParam.split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 8)
    if (ids.length === 0) return json({ items: [] })
    const marks = ids.map(() => "?").join(",")
    const found = db.prepare(`SELECT * FROM products WHERE id IN (${marks})`).all(...ids) as DbProduct[]
    return json({ items: found.map(productToJson) })
  }

  const total = (db.prepare("SELECT COUNT(*) AS c FROM products").get() as { c: number }).c
  const rows = db
    .prepare("SELECT * FROM products ORDER BY id LIMIT ? OFFSET ?")
    .all(limit, offset) as DbProduct[]

  console.log("[products] list", { page, limit, total })
  return json({
    page,
    limit,
    total,
    items: rows.map(productToJson),
  })
}

export async function POST() {
  return error("Use seed/admin tools; product create not exposed yet", 405)
}
