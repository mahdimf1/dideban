"use client"

import { useState } from "react"
import Link from "next/link"
import { Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { useAuth } from "@/components/auth-provider"
import { useCart } from "@/components/cart-provider"
import { FREE_SHIPPING_FROM, computeTotals } from "@/lib/pricing"
import { fa, toman } from "@/lib/format"

export function Summary({ shippingId }: { shippingId?: string }) {
  const { subtotal, bundleSubtotal, coupon } = useCart()
  const { user } = useAuth()
  const t = computeTotals({ subtotal, bundleSubtotal, coupon, shippingId, partner: user?.role === "partner" })
  const goods = subtotal - t.bundleDiscount - t.partnerDiscount
  return (
    <div className="sum-card">
      <h2>خلاصه سفارش</h2>
      <dl>
        <div><dt>جمع کالاها</dt><dd>{toman(subtotal)}</dd></div>
        {t.bundleDiscount > 0 && <div className="sum-off"><dt>تخفیف بسته سیستم نظارتی</dt><dd>−{toman(t.bundleDiscount)}</dd></div>}
        {t.partnerDiscount > 0 && <div className="sum-off"><dt>تخفیف همکاری</dt><dd>−{toman(t.partnerDiscount)}</dd></div>}
        {t.couponDiscount > 0 && <div className="sum-off"><dt>تخفیف ({coupon})</dt><dd>−{toman(t.couponDiscount)}</dd></div>}
        <div><dt>هزینه ارسال</dt><dd>{shippingId ? (t.shipping ? toman(t.shipping) : "رایگان") : goods >= FREE_SHIPPING_FROM ? "رایگان" : "در مرحله بعد"}</dd></div>
      </dl>
      <div className="sum-total"><span>مبلغ قابل پرداخت</span><strong>{toman(t.total)}</strong></div>
    </div>
  )
}

export default function CartPage() {
  const { items, setQty, remove, subtotal, applyCoupon, coupon } = useCart()
  const [code, setCode] = useState("")
  const [msg, setMsg] = useState("")

  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <div className="pg-wrap">
        <h1 className="pg-title">سبد خرید</h1>
        {items.length === 0 ? (
          <div className="pg-empty">
            <ShoppingBag size={42} />
            <p>سبد خرید شما خالی است.</p>
            <Link href="/products" className="btn-primary">مشاهده محصولات</Link>
          </div>
        ) : (
          <div className="cart-grid">
            <ul className="cart-list">
              {items.map((i) => (
                <li key={i.id} className="cart-row">
                  <div className="cart-name">
                    <b>{i.name}</b>
                    {(i.bundle || i.kind === "package") && <small>جزو بسته سیستم نظارتی (۵٪ تخفیف)</small>}
                    <span>{toman(i.price)}</span>
                  </div>
                  <div className="qty" role="group" aria-label={`تعداد ${i.name}`}>
                    <button type="button" onClick={() => setQty(i.id, i.qty - 1)} aria-label="کم‌کردن"><Minus size={15} /></button>
                    <output>{fa(i.qty)}</output>
                    <button type="button" onClick={() => setQty(i.id, i.qty + 1)} aria-label="اضافه‌کردن"><Plus size={15} /></button>
                  </div>
                  <strong className="cart-line">{toman(i.price * i.qty)}</strong>
                  <button type="button" className="cart-del" onClick={() => remove(i.id)} aria-label={`حذف ${i.name}`}><Trash2 size={17} /></button>
                </li>
              ))}
            </ul>
            <aside>
              <form className="coupon" onSubmit={(e) => { e.preventDefault(); setMsg(applyCoupon(code) ? "کد تخفیف اعمال شد." : "کد تخفیف معتبر نیست.") }}>
                <label htmlFor="coupon"><Tag size={15} /> کد تخفیف</label>
                <div><input id="coupon" dir="ltr" value={code} onChange={(e) => setCode(e.target.value)} placeholder="DIDBAN10" /><button className="btn-ghost" type="submit">اعمال</button></div>
                <p role="status">{msg || (coupon ? `کد ${coupon} فعال است.` : "")}</p>
              </form>
              <Summary />
              <Link href="/checkout" className="btn-primary btn-block">ادامه و تسویه حساب</Link>
              <p className="pg-note">جمع کالاها: {toman(subtotal)}</p>
            </aside>
          </div>
        )}
      </div>
      <StoreFooter />
    </main>
  )
}
