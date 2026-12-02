"use client"

import { useState } from "react"
import Link from "next/link"
import { CheckCircle2 } from "lucide-react"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { useCart } from "@/components/cart-provider"
import { FREE_SHIPPING_FROM, PAYMENT_METHODS, PROVINCES, SHIPPING_METHODS, computeTotals } from "@/lib/pricing"
import { Summary } from "@/components/cart-page"
import { useAuth } from "@/components/auth-provider"
import { apiCreateOrder } from "@/lib/client-api"
import { toman } from "@/lib/format"

const provinces = PROVINCES
const methods = SHIPPING_METHODS
const payments = PAYMENT_METHODS

export default function CheckoutPage() {
  const { items, subtotal, bundleSubtotal, coupon, clear } = useCart()
  const { user } = useAuth()
  const [f, setF] = useState({ name: "", phone: "", province: "تهران", city: "", address: "", postal: "" })
  const [ship, setShip] = useState("post")
  const [pay, setPay] = useState("online")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [order, setOrder] = useState<{ code: string; total: number } | null>(null)

  const pre = computeTotals({ subtotal, bundleSubtotal, coupon, partner: user?.role === "partner" })
  const free = subtotal - pre.bundleDiscount - pre.partnerDiscount >= FREE_SHIPPING_FROM
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value })

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (!user) er.auth = "برای ثبت سفارش وارد شوید."
    if (f.name.trim().length < 3) er.name = "نام و نام خانوادگی را وارد کنید."
    if (!/^09\d{9}$/.test(f.phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))))
      er.phone = "شماره موبایل معتبر نیست (مثل 09121234567)."
    if (!f.city.trim()) er.city = "شهر را وارد کنید."
    if (f.address.trim().length < 10) er.address = "آدرس کامل را وارد کنید."
    if (ship === "courier" && f.province !== "تهران") er.ship = "پیک فقط برای تهران فعال است."
    if (pay === "cod" && f.province !== "تهران") er.pay = "پرداخت در محل فقط برای تهران فعال است."

    const apiItems = items
      .map((i) => {
        const m = /^(?:p-|b-)?(\d+)$/.exec(i.id)
        return m ? { product_id: Number(m[1]), quantity: i.qty, bundle: Boolean(i.bundle) } : null
      })
      .filter((i): i is { product_id: number; quantity: number; bundle: boolean } => i !== null && i.product_id > 0)
    if (!apiItems.length || apiItems.length !== items.length) {
      er.items = "سبد شامل کالای نامعتبر است؛ سبد را خالی کنید و دوباره کالا اضافه کنید."
    }

    setErrors(er)
    if (Object.keys(er).length) return

    setBusy(true)
    try {
      // The server recomputes prices, discounts and shipping and stores the address; we only show its result.
      const created = await apiCreateOrder({
        items: apiItems,
        coupon,
        shipping_method: ship,
        payment_method: pay,
        recipient: { name: f.name, phone: f.phone, province: f.province, city: f.city, address: f.address, postal: f.postal },
      })
      setOrder({ code: `DB-${created.order.id}`, total: created.order.total_price })
      clear()
    } catch (err) {
      setErrors({ submit: err instanceof Error ? err.message : "ثبت سفارش ناموفق بود." })
    } finally {
      setBusy(false)
    }
  }

  if (order)
    return (
      <main className="storefront" dir="rtl">
        <StoreHeader />
        <div className="pg-wrap">
          <div className="pg-done" role="status">
            <CheckCircle2 size={52} />
            <h1>سفارش شما ثبت شد</h1>
            <p>
              کد پیگیری: <b dir="ltr">{order.code}</b>
            </p>
            <p>مبلغ سفارش: {toman(order.total)}</p>
            <p className="pg-note">سفارش در پایگاه ذخیره شد. پرداخت آنلاین هنوز فعال نیست.</p>
            <Link href="/products" className="btn-primary">
              ادامه خرید
            </Link>
          </div>
        </div>
        <StoreFooter />
      </main>
    )

  if (items.length === 0)
    return (
      <main className="storefront" dir="rtl">
        <StoreHeader />
        <div className="pg-wrap">
          <div className="pg-empty">
            <p>سبد خرید شما خالی است.</p>
            <Link href="/products" className="btn-primary">
              مشاهده محصولات
            </Link>
          </div>
        </div>
        <StoreFooter />
      </main>
    )

  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <div className="pg-wrap">
        <h1 className="pg-title">تسویه حساب</h1>
        {!user && (
          <p className="pg-note">
            برای ثبت سفارش واقعی{" "}
            <Link href="/account?next=/checkout">وارد شوید یا ثبت‌نام کنید</Link>.
          </p>
        )}
        <form className="cart-grid" onSubmit={submit} noValidate>
          <div className="fm-stack">
            <fieldset className="fm-card">
              <legend>مشخصات گیرنده</legend>
              <div className="fm-grid">
                <div className="fm-field">
                  <label htmlFor="name">نام و نام خانوادگی</label>
                  <input id="name" value={f.name} onChange={set("name")} aria-invalid={!!errors.name} />
                  {errors.name && <em>{errors.name}</em>}
                </div>
                <div className="fm-field">
                  <label htmlFor="phone">شماره موبایل</label>
                  <input id="phone" dir="ltr" inputMode="numeric" value={f.phone} onChange={set("phone")} aria-invalid={!!errors.phone} />
                  {errors.phone && <em>{errors.phone}</em>}
                </div>
                <div className="fm-field">
                  <label htmlFor="province">استان</label>
                  <select id="province" value={f.province} onChange={set("province")}>
                    {provinces.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div className="fm-field">
                  <label htmlFor="city">شهر</label>
                  <input id="city" value={f.city} onChange={set("city")} aria-invalid={!!errors.city} />
                  {errors.city && <em>{errors.city}</em>}
                </div>
                <div className="fm-field fm-wide">
                  <label htmlFor="address">آدرس کامل</label>
                  <textarea id="address" rows={3} value={f.address} onChange={set("address")} aria-invalid={!!errors.address} />
                  {errors.address && <em>{errors.address}</em>}
                </div>
                <div className="fm-field">
                  <label htmlFor="postal">کد پستی (اختیاری)</label>
                  <input id="postal" dir="ltr" inputMode="numeric" value={f.postal} onChange={set("postal")} />
                </div>
              </div>
            </fieldset>
            <fieldset className="fm-card">
              <legend>روش ارسال</legend>
              {methods.map((m) => (
                <label key={m.id} className="radio-card">
                  <input type="radio" name="ship" checked={ship === m.id} onChange={() => setShip(m.id)} />
                  <span>
                    <b>{m.label}</b>
                    <small>{m.note}</small>
                  </span>
                  <em>{free ? "رایگان" : toman(m.price)}</em>
                </label>
              ))}
              {errors.ship && <em className="fm-err">{errors.ship}</em>}
            </fieldset>
            <fieldset className="fm-card">
              <legend>روش پرداخت</legend>
              {payments.map((m) => (
                <label key={m.id} className="radio-card">
                  <input type="radio" name="pay" checked={pay === m.id} onChange={() => setPay(m.id)} />
                  <span>
                    <b>{m.label}</b>
                  </span>
                </label>
              ))}
              {errors.pay && <em className="fm-err">{errors.pay}</em>}
            </fieldset>
            {(errors.auth || errors.items || errors.submit) && (
              <em className="fm-err">{errors.auth || errors.items || errors.submit}</em>
            )}
          </div>
          <aside>
            <Summary shippingId={ship} />
            <button type="submit" className="btn-primary btn-block" disabled={busy || !user}>
              {busy ? "در حال ثبت…" : user ? "ثبت سفارش" : "ابتدا وارد شوید"}
            </button>
            {!user && (
              <Link href="/account?next=/checkout" className="btn-ghost btn-block" style={{ marginTop: 8, textAlign: "center" }}>
                ورود / ثبت‌نام
              </Link>
            )}
          </aside>
        </form>
      </div>
      <StoreFooter />
    </main>
  )
}
