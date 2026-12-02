"use client"

import { useState } from "react"
import Link from "next/link"
import { Heart, Scale, ShoppingCart } from "lucide-react"
import { useCompare } from "@/components/compare-provider"
import { ProductArtwork } from "@/components/product-art"
import { useCart } from "@/components/cart-provider"
import { fa } from "@/lib/format"
import type { Product } from "@/lib/catalog-meta"

export function ProductCard({ product }: { product: Product }) {
  const [saved, setSaved] = useState(false)
  const { add } = useCart()
  const compare = useCompare()
  const inCompare = compare.has(product.id)
  const href = `/products/${product.id}`
  return (
    <article className="store-product-card">
      <div className="product-visual">
        <Link href={href} aria-label={product.name}><ProductArtwork kind={product.kind} tone={product.color} image={product.image} alt={product.name} /></Link>
        <span className={`product-badge ${product.badge.includes("تخفیف") ? "discount-badge" : ""}`}>{product.badge}</span>
        <button className={`favorite-button ${saved ? "is-saved" : ""}`} aria-label={saved ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"} aria-pressed={saved} onClick={() => setSaved(!saved)}>
          <Heart size={17} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <h3><Link href={href}>{product.name}</Link></h3>
        <p className="product-specs">{product.specs}</p>
        <div className="product-rating"><span>★</span><b>{fa(product.rating)}</b><small>({fa(product.reviews)} دیدگاه)</small></div>
        <div className="product-price-row">
          <div className="product-price">
            <strong>{fa(product.price)}</strong><span>تومان</span>
            {product.oldPrice && <del>{fa(product.oldPrice)}</del>}
          </div>
          <button className="add-cart-button" aria-label={`افزودن ${product.name} به سبد خرید`} onClick={() => add({ id: String(product.id), name: product.name, price: product.price })}>
            <ShoppingCart size={17} />
          </button>
        </div>
        <button type="button" className={`compare-toggle ${inCompare ? "on" : ""}`} aria-pressed={inCompare} disabled={!inCompare && compare.full} onClick={() => compare.toggle(product.id)} title={!inCompare && compare.full ? "حداکثر ۴ کالا قابل مقایسه است" : undefined}>
          <Scale size={14} /> {inCompare ? "در فهرست مقایسه" : "افزودن به مقایسه"}
        </button>
      </div>
    </article>
  )
}
