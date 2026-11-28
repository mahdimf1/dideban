"use client"

import { useState } from "react"
import { Star } from "lucide-react"
import { fa } from "@/lib/format"

type Review = { name: string; rating: number; text: string; pending?: boolean }
type QA = { q: string; a?: string }

const seedReviews: Review[] = [
  { name: "محمد ر.", rating: 5, text: "کیفیت تصویر در شب عالی است و نصبش ساده بود." },
  { name: "سمیرا ک.", rating: 4, text: "برای ورودی مغازه گرفتم؛ راضی‌ام. فقط کابل همراهش کوتاه بود." },
]
const seedQA: QA[] = [{ q: "آیا با دستگاه‌های سایر برندها سازگار است؟", a: "بله، از پروتکل ONVIF پشتیبانی می‌کند و با اکثر NVRها کار می‌کند." }]

export default function ProductFeedback() {
  const [tab, setTab] = useState<"reviews" | "qa">("reviews")
  const [reviews, setReviews] = useState(seedReviews)
  const [qas, setQas] = useState(seedQA)
  const [name, setName] = useState("")
  const [text, setText] = useState("")
  const [rating, setRating] = useState(5)
  const [notice, setNotice] = useState("")

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (text.trim().length < 5) return setNotice("متن را کامل‌تر بنویسید.")
    if (tab === "reviews") setReviews([{ name: name.trim() || "کاربر", rating, text: text.trim(), pending: true }, ...reviews])
    else setQas([{ q: text.trim() }, ...qas])
    setText("")
    setNotice("ثبت شد و پس از تأیید مدیر نمایش عمومی می‌یابد. (نمایشی)")
  }

  return (
    <section className="fb" aria-label="نظرات و پرسش‌ها">
      <div role="tablist" className="fb-tabs">
        <button role="tab" aria-selected={tab === "reviews"} onClick={() => { setTab("reviews"); setNotice("") }}>نظرات ({fa(reviews.length)})</button>
        <button role="tab" aria-selected={tab === "qa"} onClick={() => { setTab("qa"); setNotice("") }}>پرسش و پاسخ ({fa(qas.length)})</button>
      </div>
      <form onSubmit={submit} className="fb-form" noValidate>
        {tab === "reviews" && (
          <>
            <div className="fm-field"><label htmlFor="fn">نام</label><input id="fn" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div className="fb-stars" role="radiogroup" aria-label="امتیاز">
              {[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} role="radio" aria-checked={rating === n} aria-label={`${fa(n)} ستاره`} onClick={() => setRating(n)}><Star size={20} fill={n <= rating ? "currentColor" : "none"} /></button>)}
            </div>
          </>
        )}
        <div className="fm-field fm-wide"><label htmlFor="ft">{tab === "reviews" ? "نظر شما" : "پرسش شما"}</label><textarea id="ft" rows={3} value={text} onChange={(e) => setText(e.target.value)} /></div>
        <button className="btn-primary" type="submit">ثبت</button>
        <p role="status" className="pg-note">{notice}</p>
      </form>
      <ul className="fb-list">
        {tab === "reviews"
          ? reviews.map((r, i) => <li key={i}><b>{r.name}</b> <span className="fb-rate" aria-label={`امتیاز ${fa(r.rating)} از ۵`}>{"★".repeat(r.rating)}</span>{r.pending && <em> · در انتظار تأیید</em>}<p>{r.text}</p></li>)
          : qas.map((x, i) => <li key={i}><b>{x.q}</b><p>{x.a ?? "در انتظار پاسخ کارشناس."}</p></li>)}
      </ul>
    </section>
  )
}
