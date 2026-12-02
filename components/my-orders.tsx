"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { apiListOrders, apiSetOrderStatus, type OrderRow } from "@/lib/client-api"
import { labelOf } from "@/lib/order-status"
import { fa, persianDate, toman } from "@/lib/format"

export default function MyOrders() {
  const [orders, setOrders] = useState<OrderRow[] | null>(null)
  const [error, setError] = useState("")
  const [busyId, setBusyId] = useState<number | null>(null)

  const load = useCallback(async () => {
    try {
      const data = await apiListOrders()
      setOrders(data.items)
      setError("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در دریافت سفارش‌ها")
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function cancel(id: number) {
    if (!window.confirm("این سفارش لغو شود؟")) return
    setBusyId(id)
    try {
      await apiSetOrderStatus(id, "cancelled")
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "لغو سفارش ناموفق بود.")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="fm-card" style={{ marginTop: 20 }} aria-labelledby="my-orders-title">
      <h2 id="my-orders-title" className="pd-sub" style={{ marginTop: 0 }}>سفارش‌های من</h2>
      {error && <em className="fm-err" role="alert">{error}</em>}
      {orders === null && !error && <p className="pg-note">در حال بارگذاری…</p>}
      {orders?.length === 0 && <p className="pg-note">هنوز سفارشی ثبت نکرده‌اید.</p>}
      {orders && orders.length > 0 && (
        <ul className="fb-list">
          {orders.map((o) => (
            <li key={o.id}>
              <b dir="ltr">DB-{o.id}</b> · {labelOf(o.status)} · {toman(o.total_price)}
              <p>
                {persianDate(new Date(o.created_at.replace(" ", "T") + "Z"))} · {o.city ? `${o.city}` : ""}
              </p>
              <div className="heading-actions">
                <Link href={`/track?code=DB-${o.id}`} className="btn-ghost">پیگیری</Link>
                <Link href={`/invoice/${o.id}`} className="btn-ghost">فاکتور</Link>
                {o.status === "pending" && (
                  <button type="button" className="btn-ghost" disabled={busyId === o.id} onClick={() => cancel(o.id)}>
                    {busyId === o.id ? "…" : "لغو سفارش"}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="pg-note">سفارش پرداخت‌نشده پس از مدتی خودکار منقضی می‌شود و موجودی آزاد می‌گردد. ({fa(60)} دقیقه به‌صورت پیش‌فرض)</p>
    </section>
  )
}
