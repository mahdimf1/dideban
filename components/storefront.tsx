"use client"

import { useMemo, useState } from "react"
import { useCart } from "@/components/cart-provider"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import type { CatalogProduct } from "@/lib/generated-products"
import { StoreHero } from "@/components/storefront/hero"
import { SystemDesigner } from "@/components/storefront/designer"
import { StoreCategories } from "@/components/storefront/categories"
import { StoreFeatured } from "@/components/storefront/featured"
import { StoreServices } from "@/components/storefront/services"

function matchesCategory(product: CatalogProduct, category: string) {
  if (category === "همه محصولات") return true
  if (category === "دوربین مداربسته") {
    return product.category === "دوربین تحت شبکه IP" || product.category === "دوربین آنالوگ"
  }
  if (category === "دستگاه ضبط") {
    return product.category === "دستگاه NVR" || product.category === "دستگاه DVR"
  }
  if (category === "پکیج‌های آماده") {
    return product.designerRole === "nvr" || product.designerRole === "camera_ip"
  }
  return product.category === category
}

export default function Storefront({ products }: { products: CatalogProduct[] }) {
  const { add } = useCart()
  const [category, setCategory] = useState("همه محصولات")
  const [search, setSearch] = useState("")
  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products
      .filter((product) => matchesCategory(product, category))
      .filter((product) => !q || `${product.name} ${product.category} ${product.specs}`.toLowerCase().includes(q))
      .slice(0, 12)
  }, [products, category, search])

  return (
    <main className="storefront" dir="rtl">
      <StoreHeader search={search} onSearch={setSearch} />
      <StoreHero />
      <SystemDesigner
        catalog={products}
        onAddLines={(lines) => {
          for (const line of lines) {
            add({ id: `b-${line.id}`, name: line.name, price: line.price, bundle: true }, line.qty)
          }
        }}
      />
      <StoreCategories category={category} onSelect={setCategory} counts={countByBucket(products)} />
      <StoreFeatured category={category} onCategory={setCategory} products={filteredProducts} />
      <StoreServices />
      <StoreFooter />
    </main>
  )
}

function countByBucket(products: CatalogProduct[]) {
  const n = (pred: (p: CatalogProduct) => boolean) => products.filter(pred).length
  return {
    cameras: n((p) => p.category === "دوربین تحت شبکه IP" || p.category === "دوربین آنالوگ"),
    recorders: n((p) => p.category === "دستگاه NVR" || p.category === "دستگاه DVR"),
    network: n((p) => p.category === "تجهیزات شبکه"),
    storage: n((p) => p.category === "هارد و ذخیره‌سازی"),
  }
}
