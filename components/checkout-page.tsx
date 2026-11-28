"use client"

import { useState } from "react"
import Link from "next/link"
import { CheckCircle2 } from "lucide-react"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { FREE_SHIPPING_FROM, useCart } from "@/components/cart-provider"
import { Summary } from "@/components/cart-page"
import { toman } from "@/lib/format"

const provinces = ["تهران", "اصفهان", "فارس", "خراسان رضوی", "آذربایجان شرقی", "گیلان", "خوزستان", "کرمان", "سایر استان‌ها"]
const methods = [
  { id: "post", label: "پست پیشتاز", note: "۳ تا ۵ روز کاری", price: 85_000 },
  { id: "tipax", label: "تیپاکس", note: "۲ تا ۴ روز کاری", price: 120_000 },
  { id: "courier", label: "پیک (فقط تهران)", note: "همان روز", price: 60_000 },
]
const payments = [
  { id: "online", label: "پرداخت آنلاین" },
  { id: "installment", label: "پرداخت اقساطی" },
  { id: "cod", label: "پرداخت در محل (تهران)" },
]

export default function CheckoutPage() {
  const { items, subtotal, discount, clear } = useCart()
  const [f, setF] = useState({ name: "", phone: "", province: "تهران", city: "", address: "", postal: "" })
  const [ship, setShip] = useState("post")
  const [pay, setPay] = useState("online")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [order, setOrder] = useState<{ code: string; total: number } | null>(null)

  const free = subtotal >= FREE_SHIPPING_FROM
  const shipPrice = free ? 0 : methods.find((m) => m.id === ship)!.price
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value })

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.name.trim().length < 3) er.name = "نام و نام خانوادگی را وارد کنید."
    if (!/^09\d{9}$/.test(f.phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))))) er.phone = "شماره موبایل معتبر نیست (مثل 09121234567)."
    if (!f.city.trim()) er.city = "شهر را وارد کنید."
    if (f.address.trim().length < 10) er.address = "آدرس کامل را وارد کنید."
    if (ship === "courier" && f.province !== "تهران") er.ship = "پیک فقط برای تهران فعال است."
    if (pay === "cod" && f.province !== "تهران") er.pay = "پرداخت در محل فقط برای تهران فعال است."
    setErrors(er)
    if (Object.keys(er).length) return
    const created = { code: `DB-${Math.floor(100000 + Math.random() * 900000)}`, total: subtotal - discount + shipPrice }
    try {
      const prev = JSON.parse(localStorage.getItem("didban-orders") ?? "[]")
      localStorage.setItem("didban-orders", JSON.stringify([{ ...created, at: Date.now() }, ...(Array.isArray(prev) ? prev : [])].slice(0, 20)))
    } catch {}
    setOrder(created)
    clear()
  }

  if (order)
    return (
      <main className="storefront" dir="rtl">
        <StoreHeader />
        <div className="pg-wrap">
          <div className="pg-done" role="status">
            <CheckCircle2 size={52} />
            <h1>سفارش شما ثبت شد</h1>
            <p>کد پیگیری: <b dir="ltr">{order.code}</b></p>
            <p>مبلغ سفارش: {toman(order.total)}</p>
            <p className="pg-note">این نسخه نمایشی است و پرداختی انجام نشده است. در نسخه نهایی به درگاه بانکی متصل می‌شود.</p>
            <Link href="/products" className="btn-primary">ادامه خرید</Link>
          </div>
        </div>
        <StoreFooter />
      </main>
    )

  if (items.length === 0)
    return (
      <main className="storefront" dir="rtl">
        <StoreHeader />
        <div className="pg-wrap"><div className="pg-empty"><p>سبد خرید شما خالی است.</p><Link href="/products" className="btn-primary">مشاهده محصولات</Link></div></div>
        <StoreFooter />
      </main>
    )

  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <div className="pg-wrap">
        <h1 className="pg-title">تسویه حساب</h1>
        <form className="cart-grid" onSubmit={submit} noValidate>
          <div className="fm-stack">
            <fieldset className="fm-card"><legend>مشخصات گیرنده</legend>
              <div className="fm-grid">
                <div className="fm-field"><label htmlFor="name">نام و نام خانوادگی</label><input id="name" value={f.name} onChange={set("name")} aria-invalid={!!errors.name} />{errors.name && <em>{errors.name}</em>}</div>
                <div className="fm-field"><label htmlFor="phone">شماره موبایل</label><input id="phone" dir="ltr" inputMode="numeric" value={f.phone} onChange={set("phone")} aria-invalid={!!errors.phone} />{errors.phone && <em>{errors.phone}</em>}</div>
                <div className="fm-field"><label htmlFor="province">استان</label><select id="province" value={f.province} onChange={set("province")}>{provinces.map((p) => <option key={p}>{p}</option>)}</select></div>
                <div className="fm-field"><label htmlFor="city">شهر</label><input id="city" value={f.city} onChange={set("city")} aria-invalid={!!errors.city} />{errors.city && <em>{errors.city}</em>}</div>
                <div className="fm-field fm-wide"><label htmlFor="address">آدرس کامل</label><textarea id="address" rows={3} value={f.address} onChange={set("address")} aria-invalid={!!errors.address} />{errors.address && <em>{errors.address}</em>}</div>
                <div className="fm-field"><label htmlFor="postal">کد پستی (اختیاری)</label><input id="postal" dir="ltr" inputMode="numeric" value={f.postal} onChange={set("postal")} /></div>
              </div>
            </fieldset>
            <fieldset className="fm-card"><legend>روش ارسال</legend>
              {methods.map((m) => (
                <label key={m.id} className="radio-card"><input type="radio" name="ship" checked={ship === m.id} onChange={() => setShip(m.id)} /><span><b>{m.label}</b><small>{m.note}</small></span><em>{free ? "رایگان" : toman(m.price)}</em></label>
              ))}
              {errors.ship && <em className="fm-err">{errors.ship}</em>}
            </fieldset>
            <fieldset className="fm-card"><legend>روش پرداخت</legend>
              {payments.map((m) => <label key={m.id} className="radio-card"><input type="radio" name="pay" checked={pay === m.id} onChange={() => setPay(m.id)} /><span><b>{m.label}</b></span></label>)}
              {errors.pay && <em className="fm-err">{errors.pay}</em>}
            </fieldset>
          </div>
          <aside>
            <Summary shipping={shipPrice} />
            <button type="submit" className="btn-primary btn-block">ثبت سفارش</button>
          </aside>
        </form>
      </div>
      <StoreFooter />
    </main>
  )
}
