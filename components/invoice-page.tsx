"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useAuth } from "@/components/auth-provider"
import { apiGetOrder, type OrderItemRow } from "@/lib/client-api"
import { labelOf } from "@/lib/order-status"
import { PAYMENT_METHODS, SHIPPING_METHODS } from "@/lib/pricing"
import { fa, persianDate, toman } from "@/lib/format"

type Order = Awaited<ReturnType<typeof apiGetOrder>>["order"] & {
  subtotal: number; bundle_discount: number; partner_discount: number; coupon: string; coupon_discount: number
  shipping_method: string; shipping_price: number; payment_method: string; recipient_phone: string; postal_code: string
}

const seller = {
  name: process.env.NEXT_PUBLIC_SELLER_NAME || "دیدبان",
  info: process.env.NEXT_PUBLIC_SELLER_INFO || "",
}

export default function InvoicePage({ id }: { id: number }) {
  const { user, loading } = useAuth()
  const [state, setState] = useState<{ order: Order; items: OrderItemRow[] } | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!user) return
    apiGetOrder(id)
      .then((d) => setState({ order: d.order as Order, items: d.items }))
      .catch(() => setError("این سفارش پیدا نشد یا به حساب شما تعلق ندارد."))
  }, [user, id])

  if (loading) return <p className="pg-note">در حال بارگذاری…</p>
  if (!user) return <p className="pg-note"><Link href={`/account?next=/invoice/${id}`}>برای مشاهده فاکتور وارد شوید</Link>.</p>
  if (error) return <p className="fm-err" role="alert">{error}</p>
  if (!state) return <p className="pg-note">در حال بارگذاری…</p>

  const { order: o, items } = state
  const date = persianDate(new Date(o.created_at.replace(" ", "T") + "Z"))
  const pay = PAYMENT_METHODS.find((m) => m.id === o.payment_method)?.label ?? o.payment_method
  const ship = SHIPPING_METHODS.find((m) => m.id === o.shipping_method)?.label ?? o.shipping_method

  return (
    <>
      <div className="no-print" style={{ margin: "0 auto 12px", maxWidth: 820, display: "flex", gap: 8 }}>
        <button type="button" className="btn-primary" onClick={() => window.print()}>چاپ یا ذخیره PDF</button>
        <Link href="/account" className="btn-ghost">بازگشت</Link>
      </div>
      <article className="invoice" dir="rtl">
        <h1>فاکتور فروش شمارهٔ DB-{o.id}</h1>
        <div className="inv-meta">
          <div><b>فروشنده:</b> {seller.name}<br />{seller.info}</div>
          <div><b>تاریخ:</b> {date}<br /><b>وضعیت:</b> {labelOf(o.status)}</div>
          <div><b>خریدار:</b> {o.recipient_name}<br /><b>موبایل:</b> <span dir="ltr">{o.recipient_phone}</span></div>
          <div><b>نشانی:</b> {o.province}، {o.city}، {o.address} {o.postal_code ? `(کدپستی ${o.postal_code})` : ""}</div>
        </div>
        <table>
          <thead><tr><th>ردیف</th><th>شرح کالا</th><th>تعداد</th><th>قیمت واحد (تومان)</th><th>مبلغ (تومان)</th></tr></thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={i}><td>{fa(i + 1)}</td><td>{it.name}{it.bundle ? " (بسته سیستم نظارتی)" : ""}</td><td>{fa(it.quantity)}</td><td>{fa(it.price_at_time)}</td><td>{fa(it.price_at_time * it.quantity)}</td></tr>
            ))}
            <tr><td colSpan={4}>جمع کالاها</td><td>{fa(o.subtotal)}</td></tr>
            {o.bundle_discount > 0 && <tr><td colSpan={4}>تخفیف بسته</td><td>−{fa(o.bundle_discount)}</td></tr>}
            {o.partner_discount > 0 && <tr><td colSpan={4}>تخفیف همکاری</td><td>−{fa(o.partner_discount)}</td></tr>}
            {o.coupon_discount > 0 && <tr><td colSpan={4}>تخفیف کد {o.coupon}</td><td>−{fa(o.coupon_discount)}</td></tr>}
            <tr><td colSpan={4}>هزینهٔ ارسال ({ship})</td><td>{o.shipping_price ? fa(o.shipping_price) : "رایگان"}</td></tr>
            <tr className="inv-total"><td colSpan={4}>مبلغ قابل پرداخت</td><td>{toman(o.total_price)}</td></tr>
          </tbody>
        </table>
        <p style={{ fontSize: 12 }}>روش پرداخت: {pay}{o.tracking_code ? ` · کد رهگیری: ${o.carrier} ${o.tracking_code}` : ""}</p>
        <p style={{ fontSize: 11, color: "#555" }}>این سند فاکتور فروش غیررسمی است. فاکتور رسمی مالیاتی (در صورت نیاز) از طریق سامانهٔ مودیان صادر می‌شود.</p>
      </article>
    </>
  )
}
