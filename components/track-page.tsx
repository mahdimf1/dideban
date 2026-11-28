"use client"

import { useState } from "react"
import { Check } from "lucide-react"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { fa, persianDate, toman } from "@/lib/format"

const steps = ["ثبت سفارش", "پرداخت", "آماده‌سازی", "ارسال شده", "تحویل"]
const demo: Record<string, { step: number; total: number; at?: number }> = {
  "DB-100001": { step: 3, total: 12_850_000 },
  "DB-100002": { step: 4, total: 3_250_000 },
}

export default function TrackPage() {
  const [code, setCode] = useState("")
  const [result, setResult] = useState<{ code: string; step: number; total: number; at?: number } | null>(null)
  const [error, setError] = useState("")

  function lookup(e: React.FormEvent) {
    e.preventDefault()
    const c = code.trim().toUpperCase()
    setResult(null)
    let found: { step: number; total: number; at?: number } | undefined = demo[c]
    if (!found) {
      try {
        const mine = JSON.parse(localStorage.getItem("didban-orders") ?? "[]") as { code: string; total: number; at: number }[]
        const m = mine.find((o) => o.code === c)
        if (m) found = { step: 0, total: m.total, at: m.at }
      } catch {}
    }
    if (found) { setResult({ code: c, ...found }); setError("") }
    else setError("سفارشی با این کد پیدا نشد. برای نمونه DB-100001 را امتحان کنید.")
  }

  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <div className="pg-wrap">
        <h1 className="pg-title">پیگیری سفارش</h1>
        <form className="fm-card track-form" onSubmit={lookup}>
          <div className="fm-field"><label htmlFor="tc">کد پیگیری سفارش</label><input id="tc" dir="ltr" placeholder="DB-123456" value={code} onChange={(e) => setCode(e.target.value)} /></div>
          <button className="btn-primary" type="submit">پیگیری</button>
        </form>
        <p role="alert" className="fm-err">{error}</p>
        {result && (
          <section className="fm-card" aria-live="polite">
            <p>سفارش <b dir="ltr">{result.code}</b> · مبلغ {toman(result.total)}{result.at ? ` · ثبت‌شده در ${persianDate(new Date(result.at))}` : ""}</p>
            <ol className="track-steps">
              {steps.map((s, i) => (
                <li key={s} className={i < result.step ? "done" : i === result.step ? "now" : ""} aria-current={i === result.step ? "step" : undefined}>
                  <span>{i < result.step ? <Check size={14} /> : fa(i + 1)}</span>{s}
                </li>
              ))}
            </ol>
            <p className="pg-note">وضعیت‌ها نمایشی‌اند و در نسخهٔ نهایی از سیستم سفارش و حامل‌های ارسال خوانده می‌شوند.</p>
          </section>
        )}
      </div>
      <StoreFooter />
    </main>
  )
}
