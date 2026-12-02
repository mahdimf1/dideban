"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Star } from "lucide-react"
import { useAuth } from "@/components/auth-provider"
import { apiGet, apiSend } from "@/lib/client-api"
import { fa } from "@/lib/format"

type Review = { id: number; name: string; rating: number; body: string }
type QA = { id: number; question: string; answer: string | null }
type Data = { reviews: Review[]; questions: QA[]; rating: { count: number; average: number } }

// Text is rendered as plain text by React (never as HTML), and nothing appears until staff approve it.
export default function ProductFeedback({ productId }: { productId: number }) {
  const { user } = useAuth()
  const [tab, setTab] = useState<"reviews" | "qa">("reviews")
  const [data, setData] = useState<Data | null>(null)
  const [text, setText] = useState("")
  const [rating, setRating] = useState(5)
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const c = new AbortController()
    apiGet<Data>(`/api/products/${productId}/feedback`, c.signal).then(setData).catch(() => {})
    return () => c.abort()
  }, [productId])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      await apiSend("POST", `/api/products/${productId}/feedback`, tab === "reviews" ? { type: "review", rating, text } : { type: "question", text })
      setText("")
      setNotice("ثبت شد و پس از تأیید کارشناس نمایش داده می‌شود.")
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "ثبت ناموفق بود.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="fb" aria-label="نظرات و پرسش‌ها">
      <div role="tablist" className="fb-tabs">
        <button role="tab" aria-selected={tab === "reviews"} onClick={() => { setTab("reviews"); setNotice("") }}>نظرات ({fa(data?.rating.count ?? 0)})</button>
        <button role="tab" aria-selected={tab === "qa"} onClick={() => { setTab("qa"); setNotice("") }}>پرسش و پاسخ ({fa(data?.questions.length ?? 0)})</button>
      </div>
      {user ? (
        <form onSubmit={submit} className="fb-form" noValidate>
          {tab === "reviews" && (
            <div className="fb-stars" role="radiogroup" aria-label="امتیاز">
              {[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} role="radio" aria-checked={rating === n} aria-label={`${fa(n)} ستاره`} onClick={() => setRating(n)}><Star size={20} fill={n <= rating ? "currentColor" : "none"} /></button>)}
            </div>
          )}
          <div className="fm-field fm-wide"><label htmlFor="ft">{tab === "reviews" ? "نظر شما" : "پرسش شما"}</label><textarea id="ft" rows={3} value={text} onChange={(e) => setText(e.target.value)} /></div>
          <button className="btn-primary" type="submit" disabled={busy}>ثبت</button>
          <p role="status" className="pg-note">{notice}</p>
        </form>
      ) : (
        <p className="pg-note"><Link href={`/account?next=${encodeURIComponent(`/products/${productId}`)}`}>وارد شوید</Link> تا نظر یا پرسش خود را ثبت کنید.</p>
      )}
      <ul className="fb-list">
        {tab === "reviews"
          ? data?.reviews.map((r) => <li key={r.id}><b>{r.name}</b> <span className="fb-rate" aria-label={`امتیاز ${fa(r.rating)} از ۵`}>{"★".repeat(r.rating)}</span><p>{r.body}</p></li>)
          : data?.questions.map((x) => <li key={x.id}><b>{x.question}</b><p>{x.answer}</p></li>)}
        {data && (tab === "reviews" ? data.reviews.length === 0 : data.questions.length === 0) && <li><p>هنوز موردی منتشر نشده است.</p></li>}
      </ul>
    </section>
  )
}
