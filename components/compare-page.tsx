"use client"

import Link from "next/link"
import { Scale, ShoppingCart, X } from "lucide-react"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { ProductArtwork } from "@/components/product-art"
import { useCompare } from "@/components/compare-provider"
import { useCart } from "@/components/cart-provider"
import { products } from "@/lib/data"
import { fa } from "@/lib/format"

export default function ComparePage() {
  const { ids, remove, clear } = useCompare()
  const { add } = useCart()
  const list = ids.map((id) => products.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p)

  const detailKeys: string[] = Array.from(new Set<string>(list.flatMap((p) => p.details.map(([k]) => k as string))))
  const rows: { label: string; values: string[] }[] = [
    { label: "قیمت", values: list.map((p) => `${fa(p.price)} تومان`) },
    { label: "برند", values: list.map((p) => p.brand) },
    { label: "دسته‌بندی", values: list.map((p) => p.category) },
    { label: "امتیاز", values: list.map((p) => fa(p.rating)) },
    { label: "موجودی", values: list.map((p) => (p.stock > 5 ? "موجود" : `${fa(p.stock)} عدد`)) },
    ...detailKeys.map((k) => ({ label: k, values: list.map((p) => p.details.find(([key]) => key === k)?.[1] ?? "—") })),
  ]

  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <div className="pg-wrap">
        <div className="pg-head">
          <h1 className="pg-title">مقایسه محصولات</h1>
          {list.length > 0 && <button type="button" className="btn-ghost" onClick={clear}>پاک‌کردن همه</button>}
        </div>
        {list.length < 2 ? (
          <div className="pg-empty">
            <Scale size={42} />
            <p>{list.length === 0 ? "هنوز کالایی برای مقایسه انتخاب نکرده‌اید." : "برای مقایسه حداقل ۲ کالا لازم است."}</p>
            <p className="pg-note">روی «افزودن به مقایسه» در کارت محصولات بزنید (حداکثر ۴ کالا).</p>
            <Link href="/products" className="btn-primary">مشاهده محصولات</Link>
          </div>
        ) : (
          <div className="cmp-scroll">
            <table className="cmp-table">
              <thead>
                <tr>
                  <td />
                  {list.map((p) => (
                    <th key={p.id} scope="col">
                      <button type="button" className="cart-del cmp-x" aria-label={`حذف ${p.name} از مقایسه`} onClick={() => remove(p.id)}><X size={16} /></button>
                      <div className="cmp-art"><ProductArtwork kind={p.kind} tone={p.color} image={p.image} alt={p.name} /></div>
                      <Link href={`/products/${p.id}`}>{p.name}</Link>
                      <button type="button" className="btn-primary cmp-add" onClick={() => add({ id: String(p.id), name: p.name, price: p.price })}><ShoppingCart size={15} /> افزودن به سبد</button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const diff = new Set(r.values).size > 1
                  return (
                    <tr key={r.label} className={diff ? "cmp-diff" : ""}>
                      <th scope="row">{r.label}{diff && <span className="sr-only"> (تفاوت دارد)</span>}</th>
                      {r.values.map((v, i) => <td key={i}>{v}</td>)}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        {list.length >= 2 && <p className="pg-note">ردیف‌های رنگی نشان‌دهندهٔ تفاوت بین کالاها هستند.</p>}
      </div>
      <StoreFooter />
    </main>
  )
}
