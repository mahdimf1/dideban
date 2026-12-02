"use client"

import { useState } from "react"
import Link from "next/link"
import { Check, Minus, Plus, ShieldCheck, ShoppingCart, Truck } from "lucide-react"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { ProductArtwork } from "@/components/product-art"
import { ProductCard } from "@/components/product-card"
import ProductFeedback from "@/components/product-feedback"
import RestockAlert from "@/components/restock-alert"
import { useCart } from "@/components/cart-provider"
import { fa, toman } from "@/lib/format"
import type { CatalogProduct } from "@/lib/generated-products"

function DayNight() {
  const [pos, setPos] = useState(50)
  return (
    <div className="pd-compare" style={{ ["--pos" as string]: `${pos}%` }}>
      <div className="pd-scene pd-day"><i /></div>
      <div className="pd-scene pd-night"><i /></div>
      <span className="pd-tag pd-tag-night">شب</span>
      <span className="pd-tag pd-tag-day">روز</span>
      <i className="pd-handle" aria-hidden="true" />
      <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(+e.target.value)} aria-label="مقایسه کیفیت تصویر در روز و شب" />
    </div>
  )
}

export default function ProductDetail({ product, related }: { product: CatalogProduct; related: CatalogProduct[] }) {
  const { add } = useCart()
  const [qty, setQty] = useState(1)
  const [done, setDone] = useState(false)
  const isCamera = product.category.includes("دوربین")

  function addToCart() {
    add({ id: String(product.id), name: product.name, price: product.price }, qty)
    setDone(true)
    setTimeout(() => setDone(false), 2200)
  }

  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <div className="pg-wrap">
        <nav className="pg-crumbs" aria-label="مسیر">
          <Link href="/">خانه</Link> / <Link href="/products">محصولات</Link> /{" "}
          <Link href={`/products?cat=${encodeURIComponent(product.category)}`}>{product.category}</Link>
        </nav>
        <div className="pd-grid">
          <div className="pd-media">
            <div className="pd-art">
              <ProductArtwork kind={product.kind} tone={product.color} image={product.image} alt={product.name} />
            </div>
            {isCamera && (
              <>
                <h2 className="pd-sub">مقایسه تصویر روز و شب</h2>
                <DayNight />
              </>
            )}
          </div>
          <div className="pd-buy">
            <span className="product-category">
              {product.brand} · {product.category}
            </span>
            <h1 className="pg-title">{product.name}</h1>
            {product.nameEn && (
              <p className="pd-name-en" dir="ltr" lang="en">
                {product.nameEn}
              </p>
            )}
            {product.model && (
              <p className="pd-model">
                مدل فنی: <b dir="ltr">{product.model}</b>
              </p>
            )}
            <div className="product-rating">
              <span>★</span>
              <b>{fa(product.rating)}</b>
              <small>({fa(product.reviews)} دیدگاه)</small>
            </div>
            <p className="pd-desc">{product.desc}</p>
            <ul className="pd-feats">
              {product.features.map((f) => (
                <li key={f}>
                  <Check size={14} /> {f}
                </li>
              ))}
            </ul>
            <div className="pd-price">
              <strong>{fa(product.price)}</strong>
              <span>تومان</span>
              {product.oldPrice && <del>{fa(product.oldPrice)}</del>}
            </div>
            <p className={product.stock > 5 ? "pd-stock ok" : "pd-stock low"}>
              {product.stock > 5 ? "موجود در انبار" : `تنها ${fa(product.stock)} عدد باقی مانده`}
            </p>
            <div className="pd-actions">
              <div className="qty" role="group" aria-label="تعداد">
                <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="کم‌کردن">
                  <Minus size={15} />
                </button>
                <output>{fa(qty)}</output>
                <button type="button" onClick={() => setQty(Math.min(product.stock, qty + 1))} aria-label="اضافه‌کردن">
                  <Plus size={15} />
                </button>
              </div>
              <button type="button" className="btn-primary" onClick={addToCart}>
                {done ? (
                  <>
                    <Check size={17} /> به سبد اضافه شد
                  </>
                ) : (
                  <>
                    <ShoppingCart size={17} /> افزودن به سبد · {toman(product.price * qty)}
                  </>
                )}
              </button>
            </div>
            <ul className="pd-assure">
              <li>
                <Truck size={16} /> ارسال به سراسر کشور؛ ارسال رایگان برای خرید بالای ۱۰ میلیون تومان
              </li>
              <li>
                <ShieldCheck size={16} /> گارانتی معتبر و ضمانت اصالت کالا
              </li>
            </ul>
          </div>
        </div>
        <section className="pd-specs">
          <h2 className="pd-sub">مشخصات فنی</h2>
          <table>
            <tbody>
              <tr>
                <th scope="row">کد کالا</th>
                <td dir="ltr">{product.sku}</td>
              </tr>
              {product.model && (
                <tr>
                  <th scope="row">مدل فنی</th>
                  <td dir="ltr">{product.model}</td>
                </tr>
              )}
              {product.nameEn && (
                <tr>
                  <th scope="row">نام انگلیسی</th>
                  <td dir="ltr">{product.nameEn}</td>
                </tr>
              )}
              {product.details.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <h2 className="pd-sub">نظرات و پرسش‌ها</h2>
        {product.stock <= 0 && <RestockAlert productId={product.id} />}
        <ProductFeedback key={product.id} productId={product.id} />
        {related.length > 0 && (
          <section>
            <h2 className="pd-sub">محصولات مرتبط</h2>
            <div className="store-products-grid pg-grid">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
      <StoreFooter />
    </main>
  )
}
