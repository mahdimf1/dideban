"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Check } from "lucide-react"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { useAuth } from "@/components/auth-provider"
import { apiGetOrder, type OrderItemRow, type OrderRow } from "@/lib/client-api"
import { labelOf, trackStep } from "@/lib/order-status"
import { fa, persianDate, toman } from "@/lib/format"

const steps = ["ثبت سفارش", "پرداخت", "آماده‌سازی", "ارسال شده", "تحویل"]

export default function TrackPage() {
  const { user } = useAuth()
  const initial = useSearchParams().get("code") ?? ""
  const [code, setCode] = useState(initial)
  const [result, setResult] = useState<{ order: OrderRow; items: OrderItemRow[] } | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function lookup(raw: string) {
    const match = /^(?:DB-)?(\d{1,9})$/i.exec(raw.trim())
    setResult(null)
    if (!match) return setError("کد پیگیری را به شکل DB-123 وارد کنید.")
    setBusy(true)
    try {
      setResult(await apiGetOrder(Number(match[1])))
      setError("")
    } catch (err) {
      setError(err instanceof Error && err.message !== "Not found" && err.message !== "Forbidden" ? err.message : "سفارشی با این کد در حساب شما پیدا نشد.")
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (user && initial) void lookup(initial)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, initial])

  const step = result ? trackStep(result.order.status) : null

  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <div className="pg-wrap">
        <h1 className="pg-title">پیگیری سفارش</h1>
        {!user ? (
          <p className="pg-note">
            برای پیگیری سفارش ابتدا <Link href={`/account?next=${encodeURIComponent("/track" + (initial ? `?code=${initial}` : ""))}`}>وارد حساب خود شوید</Link>.
          </p>
        ) : (
          <form className="fm-card track-form" onSubmit={(e) => { e.preventDefault(); void lookup(code) }}>
            <div className="fm-field"><label htmlFor="tc">کد پیگیری سفارش</label><input id="tc" dir="ltr" placeholder="DB-123" value={code} onChange={(e) => setCode(e.target.value)} /></div>
            <button className="btn-primary" type="submit" disabled={busy}>{busy ? "…" : "پیگیری"}</button>
          </form>
        )}
        <p role="alert" className="fm-err">{error}</p>
        {result && (
          <section className="fm-card" aria-live="polite">
            <p>
              سفارش <b dir="ltr">DB-{result.order.id}</b> · {labelOf(result.order.status)} · مبلغ {toman(result.order.total_price)} ·{" "}
              {persianDate(new Date(result.order.created_at.replace(" ", "T") + "Z"))}
            </p>
            {step === null ? (
              <p className="pg-note">این سفارش {labelOf(result.order.status)} است.</p>
            ) : (
              <ol className="track-steps">
                {steps.map((s, i) => (
                  <li key={s} className={i < step ? "done" : i === step ? "now" : ""} aria-current={i === step ? "step" : undefined}>
                    <span>{i < step ? <Check size={14} /> : fa(i + 1)}</span>{s}
                  </li>
                ))}
              </ol>
            )}
            {result.order.tracking_code && <p>کد رهگیری مرسوله ({result.order.carrier}): <b dir="ltr">{result.order.tracking_code}</b></p>}
            <ul className="fb-list">
              {result.items.map((it, i) => <li key={i}>{it.name} × {fa(it.quantity)} · {toman(it.price_at_time * it.quantity)}</li>)}
            </ul>
          </section>
        )}
      </div>
      <StoreFooter />
    </main>
  )
}
