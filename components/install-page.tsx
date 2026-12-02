"use client"

import { useState } from "react"
import { CheckCircle2 } from "lucide-react"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { apiSend } from "@/lib/client-api"

const steps = ["ثبت درخواست", "هماهنگی با تکنسین", "نصب و راه‌اندازی", "تحویل و آموزش"]
const cities = ["تهران", "کرج", "اصفهان", "شیراز", "مشهد", "تبریز", "رشت", "اهواز", "سایر شهرها"]
const services = ["نصب دوربین مداربسته", "نصب شبکه و سوئیچ", "نصب دزدگیر", "بازدید و مشاوره رایگان"]

export default function InstallPage() {
  const [f, setF] = useState({ name: "", phone: "", city: "تهران", service: services[0], date: "", note: "" })
  const [err, setErr] = useState<Record<string, string>>({})
  const [code, setCode] = useState("")
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value })

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.name.trim().length < 3) er.name = "نام را وارد کنید."
    if (!/^09\d{9}$/.test(f.phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))))) er.phone = "شماره موبایل معتبر نیست."
    if (!f.date) er.date = "تاریخ دلخواه را انتخاب کنید."
    setErr(er)
    if (Object.keys(er).length) return
    // Install requests arrive in the staff inbox as contact messages (admin: تیکت‌ها و پیام‌ها).
    const message = `درخواست نصب: ${f.service} | شهر: ${f.city} | تاریخ دلخواه: ${f.date} | ${f.note || "بدون توضیح"}`
    apiSend("POST", "/api/contact", { name: f.name, phone: f.phone, message })
      .then(() => setCode("ثبت شد"))
      .catch((e: Error) => setErr({ date: e.message }))
  }

  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <div className="pg-wrap">
        <h1 className="pg-title">رزرو نصب و خدمات</h1>
        <ol className="pg-steps">{steps.map((s, i) => <li key={s} className={code ? "done" : i === 0 ? "now" : ""}><span>{i + 1}</span>{s}</li>)}</ol>
        {code ? (
          <div className="pg-done" role="status"><CheckCircle2 size={48} /><h2>درخواست شما ثبت شد</h2><p className="pg-note">کارشناس ما برای هماهنگی زمان نصب با شما تماس می‌گیرد. (نسخه نمایشی)</p></div>
        ) : (
          <form className="fm-card" onSubmit={submit} noValidate>
            <div className="fm-grid">
              <div className="fm-field"><label htmlFor="n">نام و نام خانوادگی</label><input id="n" value={f.name} onChange={set("name")} />{err.name && <em>{err.name}</em>}</div>
              <div className="fm-field"><label htmlFor="m">شماره موبایل</label><input id="m" dir="ltr" inputMode="numeric" value={f.phone} onChange={set("phone")} />{err.phone && <em>{err.phone}</em>}</div>
              <div className="fm-field"><label htmlFor="c">شهر</label><select id="c" value={f.city} onChange={set("city")}>{cities.map((c) => <option key={c}>{c}</option>)}</select></div>
              <div className="fm-field"><label htmlFor="s">نوع خدمت</label><select id="s" value={f.service} onChange={set("service")}>{services.map((c) => <option key={c}>{c}</option>)}</select></div>
              <div className="fm-field"><label htmlFor="d">تاریخ دلخواه</label><input id="d" type="date" value={f.date} onChange={set("date")} />{err.date && <em>{err.date}</em>}</div>
              <div className="fm-field fm-wide"><label htmlFor="t">توضیحات (تعداد دوربین، نوع ساختمان و...)</label><textarea id="t" rows={3} value={f.note} onChange={set("note")} /></div>
            </div>
            <button className="btn-primary" type="submit">ثبت درخواست نصب</button>
          </form>
        )}
      </div>
      <StoreFooter />
    </main>
  )
}
