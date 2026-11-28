import { error, json } from "@/lib/api"
import { getDb, productToJson, type DbProduct } from "@/lib/db"

export const runtime = "nodejs"

export async function GET(req: Request) {
  const url = new URL(req.url)
  const page = Math.max(1, Number(url.searchParams.get("page") || 1) || 1)
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit") || 20) || 20))
  const offset = (page - 1) * limit

  const db = getDb()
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
