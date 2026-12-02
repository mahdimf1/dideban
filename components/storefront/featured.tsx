"use client"

import Link from "next/link"
import { ArrowLeft, SlidersHorizontal } from "lucide-react"
import { ProductCard } from "@/components/product-card"
import type { Product } from "@/lib/catalog-meta"

export function StoreFeatured({
  category,
  onCategory,
  products,
}: {
  category: string
  onCategory: (tab: string) => void
  products: Product[]
}) {
  return (
    <section className="featured-section" id="featured">
      <div className="section-heading featured-heading">
        <div>
          <span className="section-kicker">انتخاب مشتریان</span>
          <h2>محصولات پرفروش</h2>
          <p>پیشنهادهایی که کیفیت‌شان را پس داده‌اند.</p>
        </div>
        <div className="product-tabs" role="group" aria-label="فیلتر محصولات">
          {["همه محصولات", "دوربین مداربسته", "دستگاه ضبط", "تجهیزات شبکه", "هارد و ذخیره‌سازی"].map((tab) => (
            <button type="button" className={category === tab ? "tab-active" : ""} key={tab} onClick={() => onCategory(tab)}>
              {tab}
            </button>
          ))}
        </div>
        <Link href="/products" className="filter-button">
          <SlidersHorizontal size={16} /> فیلترها
        </Link>
      </div>
      <div className="store-products-grid">
        {products.length ? products.map((product) => <ProductCard key={product.id} product={product} />) : <div className="empty-products">محصولی در این دسته‌بندی پیدا نشد.</div>}
      </div>
      <Link href="/products" className="all-products-link">
        مشاهده همه محصولات <ArrowLeft size={16} />
      </Link>
    </section>
  )
}
