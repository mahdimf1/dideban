import type { Product, ProductKind } from "@/lib/data"
import { getDb, productToJson, type DbProduct } from "@/lib/db"

function rowToProduct(row: DbProduct): Product {
  const raw = productToJson(row) as Record<string, unknown>
  return {
    id: row.id,
    name: row.name,
    brand: String(raw.brand ?? ""),
    category: String(raw.category ?? ""),
    price: row.price,
    oldPrice: typeof raw.oldPrice === "number" ? raw.oldPrice : undefined,
    badge: String(raw.badge ?? ""),
    kind: (raw.kind as ProductKind) || "bullet",
    color: String(raw.color ?? "#eef3f7"),
    image: row.image_url ?? undefined,
    specs: String(raw.specs ?? ""),
    rating: Number(raw.rating ?? 0),
    reviews: Number(raw.reviews ?? 0),
    stock: row.stock,
    sku: row.sku ?? `SKU-${row.id}`,
    features: Array.isArray(raw.features) ? (raw.features as string[]) : [],
    details: Array.isArray(raw.details) ? (raw.details as [string, string][]) : [],
    desc: row.description,
  }
}

export function listProducts(): Product[] {
  const rows = getDb().prepare("SELECT * FROM products ORDER BY id").all() as DbProduct[]
  return rows.map(rowToProduct)
}

export function getProduct(id: number): Product | undefined {
  const row = getDb().prepare("SELECT * FROM products WHERE id = ?").get(id) as DbProduct | undefined
  return row ? rowToProduct(row) : undefined
}
