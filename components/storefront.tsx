"use client"

import { useMemo, useState } from "react"
import { useCart } from "@/components/cart-provider"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import type { Product } from "@/lib/data"
import { StoreHero } from "@/components/storefront/hero"
import { SystemDesigner } from "@/components/storefront/designer"
import { StoreCategories } from "@/components/storefront/categories"
import { StoreFeatured } from "@/components/storefront/featured"
import { StoreServices } from "@/components/storefront/services"

export default function Storefront({ products }: { products: Product[] }) {
  const { add } = useCart()
  const [category, setCategory] = useState("همه محصولات")
  const [search, setSearch] = useState("")
  const filteredProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          (category === "همه محصولات" || product.category === category) &&
          `${product.name} ${product.category} ${product.specs}`.toLowerCase().includes(search.trim().toLowerCase()),
      ),
    [products, category, search],
  )

  return (
    <main className="storefront" dir="rtl">
      <StoreHeader search={search} onSearch={setSearch} />
      <StoreHero />
      <SystemDesigner onAdd={(item) => add({ id: `pkg-${item.name}`, name: item.name, price: item.price, kind: "package" })} />
      <StoreCategories category={category} onSelect={setCategory} />
      <StoreFeatured category={category} onCategory={setCategory} products={filteredProducts} />
      <StoreServices />
      <StoreFooter />
    </main>
  )
}
