import type { ProductKind } from "@/lib/catalog-meta"
import type { CatalogProduct } from "@/lib/generated-products"
import { getDb, productToJson, type DbProduct } from "@/lib/db"

function rowToProduct(row: DbProduct): CatalogProduct {
  const raw = productToJson(row) as Record<string, unknown>
  return {
    id: row.id,
    name: row.name,
    nameEn: typeof raw.nameEn === "string" ? raw.nameEn : undefined,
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
    model: typeof raw.model === "string" ? raw.model : undefined,
    features: Array.isArray(raw.features) ? (raw.features as string[]) : [],
    details: Array.isArray(raw.details) ? (raw.details as [string, string][]) : [],
    desc: row.description,
    designerRole: typeof raw.designerRole === "string" ? raw.designerRole : undefined,
    channels: typeof raw.channels === "number" ? raw.channels : undefined,
    capacityTb: typeof raw.capacityTb === "number" ? raw.capacityTb : undefined,
    ports: typeof raw.ports === "number" ? raw.ports : undefined,
    nightColor: typeof raw.nightColor === "boolean" ? raw.nightColor : undefined,
    cameraType: typeof raw.cameraType === "string" ? raw.cameraType : undefined,
  }
}

/**
 * Lightweight list for the home and listing pages. The long fields (spec table, description, English
 * title) are only needed on the product page, so they are left out of the HTML sent to every visitor.
 */
export function listProductCards(): CatalogProduct[] {
  return listProducts().map((p) => ({ ...p, details: [], desc: "", nameEn: undefined, model: undefined }))
}

export function listProducts(): CatalogProduct[] {
  const rows = getDb().prepare("SELECT * FROM products ORDER BY id").all() as DbProduct[]
  return rows.map(rowToProduct)
}

export function getProduct(id: number): CatalogProduct | undefined {
  const row = getDb().prepare("SELECT * FROM products WHERE id = ?").get(id) as DbProduct | undefined
  return row ? rowToProduct(row) : undefined
}
