import type { MetadataRoute } from "next"
import { products } from "@/lib/data"
import { articles } from "@/lib/content"

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com"

export default function sitemap(): MetadataRoute.Sitemap {
  const fixed = ["", "/products", "/tools", "/compare", "/learn", "/install", "/track", "/partner", "/contact", "/terms", "/privacy"]
  return [
    ...fixed.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const })),
    ...products.map((p) => ({ url: `${base}/products/${p.id}`, changeFrequency: "weekly" as const })),
    ...articles.map((a) => ({ url: `${base}/learn/${a.slug}`, changeFrequency: "monthly" as const })),
  ]
}
