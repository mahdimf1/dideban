// Small, client-safe catalog metadata. Do NOT import lib/data or lib/generated-products from client
// components: that pulls the whole seed catalog into the browser bundle.

export type ProductKind = "bullet" | "dome" | "nvr" | "drive"

export type Product = {
  id: number
  name: string
  /** English commercial / model title shown on product page. */
  nameEn?: string
  brand: string
  category: string
  price: number
  oldPrice?: number
  badge: string
  kind: ProductKind
  color: string
  /** Optional real product photo; ProductArtwork falls back to CSS art when missing. */
  image?: string
  specs: string
  rating: number
  reviews: number
  stock: number
  sku: string
  /** Manufacturer-style technical model code. */
  model?: string
  features: string[]
  details: [string, string][]
  desc: string
}

/** Optional demo photos by kind. Empty = CSS art fallback (faster LCP). */
export const productKindImages: Partial<Record<ProductKind, string>> = {}

export const featureFilters = ["رنگی در شب", "IP67", "میکروفون", "PoE", "4K", "هوش مصنوعی"]

export const categoryList = [
  "دوربین تحت شبکه IP",
  "دوربین آنالوگ",
  "دستگاه NVR",
  "دستگاه DVR",
  "هارد و ذخیره‌سازی",
  "تجهیزات شبکه",
]
