import { getDb } from "@/lib/db"

/** Persian-aware normalisation: Arabic ي/ك, ZWNJ, digits and case, so "ي" and "ی" match. */
export function normalizeFa(input: string): string {
  return input
    .replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/ۀ/g, "ه").replace(/\u200c/g, " ")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
}

type Entry = { id: number; name: string; price: number; category: string; haystack: string; startsWith: string }
let cache: { at: number; entries: Entry[] } | null = null

function entries(): Entry[] {
  if (cache && Date.now() - cache.at < 30_000) return cache.entries
  const rows = getDb().prepare("SELECT id, name, price, sku, payload FROM products").all() as { id: number; name: string; price: number; sku: string | null; payload: string }[]
  const list = rows.map((r) => {
    const x = JSON.parse(r.payload || "{}") as Record<string, unknown>
    const category = String(x.category ?? "")
    return { id: r.id, name: r.name, price: r.price, category, startsWith: normalizeFa(r.name), haystack: normalizeFa([r.name, r.sku ?? "", x.brand ?? "", category, x.nameEn ?? "", x.model ?? ""].join(" ")) }
  })
  cache = { at: Date.now(), entries: list }
  return list
}

export function invalidateSearchCache() {
  cache = null
}

export function searchProducts(query: string, limit = 8) {
  const q = normalizeFa(query).slice(0, 60)
  if (q.length < 2) return []
  const tokens = q.split(" ")
  return entries()
    .filter((e) => tokens.every((t) => e.haystack.includes(t)))
    .map((e) => ({ e, score: e.startsWith.startsWith(q) ? 0 : e.startsWith.includes(q) ? 1 : 2 }))
    .sort((a, b) => a.score - b.score || a.e.name.length - b.e.name.length)
    .slice(0, limit)
    .map(({ e }) => ({ id: e.id, name: e.name, price: e.price, category: e.category }))
}
