"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { ProductCard } from "@/components/product-card"
import { categoryList, featureFilters, type Product } from "@/lib/catalog-meta"
import { fa } from "@/lib/format"

const sorts = [
  { v: "popular", l: "محبوب‌ترین" },
  { v: "cheap", l: "ارزان‌ترین" },
  { v: "expensive", l: "گران‌ترین" },
  { v: "rating", l: "بیشترین امتیاز" },
]

export default function ProductsPage({
  products,
  initialQuery = "",
  initialCategory = "",
}: {
  products: Product[]
  initialQuery?: string
  initialCategory?: string
}) {
  const [query, setQuery] = useState(initialQuery)
  const [cats, setCats] = useState<string[]>(initialCategory ? [initialCategory] : [])
  const [feats, setFeats] = useState<string[]>([])
  const [max, setMax] = useState(50_000_000)
  const [inStock, setInStock] = useState(false)
  const [sort, setSort] = useState("popular")

  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

  const result = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = products.filter(
      (p) =>
        (!q || `${p.name} ${p.brand} ${p.category} ${p.specs}`.toLowerCase().includes(q)) &&
        (!cats.length || cats.includes(p.category)) &&
        feats.every((f) => p.features.includes(f)) &&
        p.price <= max &&
        (!inStock || p.stock > 0),
    )
    const by = {
      popular: (a: typeof list[number], b: typeof list[number]) => b.reviews - a.reviews,
      cheap: (a: typeof list[number], b: typeof list[number]) => a.price - b.price,
      expensive: (a: typeof list[number], b: typeof list[number]) => b.price - a.price,
      rating: (a: typeof list[number], b: typeof list[number]) => b.rating - a.rating,
    }[sort as "popular"]
    return [...list].sort(by)
  }, [products, query, cats, feats, max, inStock, sort])

  return (
    <main className="storefront" dir="rtl">
      <StoreHeader search={query} onSearch={setQuery} />
      <div className="pg-wrap">
        <nav className="pg-crumbs" aria-label="مسیر"><Link href="/">خانه</Link> / <span>محصولات</span></nav>
        <div className="pg-head">
          <h1 className="pg-title">محصولات</h1>
          <label className="pg-sort">مرتب‌سازی
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              {sorts.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
            </select>
          </label>
        </div>
        <div className="pg-layout">
          <aside className="pg-filters" aria-label="فیلترها">
            <fieldset><legend>دسته‌بندی</legend>
              {categoryList.map((c) => <label key={c} className="pg-check"><input type="checkbox" checked={cats.includes(c)} onChange={() => toggle(cats, setCats, c)} />{c}</label>)}
            </fieldset>
            <fieldset><legend>ویژگی‌ها</legend>
              {featureFilters.map((f) => <label key={f} className="pg-check"><input type="checkbox" checked={feats.includes(f)} onChange={() => toggle(feats, setFeats, f)} />{f}</label>)}
            </fieldset>
            <fieldset><legend>حداکثر قیمت: {fa(max)} تومان</legend>
              <input type="range" min={1_000_000} max={50_000_000} step={500_000} value={max} onChange={(e) => setMax(+e.target.value)} aria-label="حداکثر قیمت" />
            </fieldset>
            <label className="pg-check"><input type="checkbox" checked={inStock} onChange={() => setInStock(!inStock)} />فقط کالاهای موجود</label>
            <button className="btn-ghost" type="button" onClick={() => { setCats([]); setFeats([]); setMax(50_000_000); setInStock(false); setQuery("") }}>پاک‌کردن فیلترها</button>
          </aside>
          <section aria-live="polite">
            <p className="pg-count">{fa(result.length)} کالا</p>
            <div className="store-products-grid pg-grid">
              {result.length ? result.map((p) => <ProductCard key={p.id} product={p} />) : <div className="empty-products">کالایی با این فیلترها پیدا نشد.</div>}
            </div>
          </section>
        </div>
      </div>
      <StoreFooter />
    </main>
  )
}
