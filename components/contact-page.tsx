"use client"

import { useState } from "react"
import { CheckCircle2, Clock, Phone } from "lucide-react"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { apiSend } from "@/lib/client-api"

export default function ContactPage() {
  const [f, setF] = useState({ name: "", phone: "", msg: "" })
  const [err, setErr] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value })

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.name.trim().length < 3) er.name = "نام را وارد کنید."
    if (!/^09\d{9}$/.test(f.phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))))) er.phone = "شماره موبایل معتبر نیست."
    if (f.msg.trim().length < 10) er.msg = "پیام را کامل‌تر بنویسید."
    setErr(er)
    if (Object.keys(er).length) return
    apiSend("POST", "/api/contact", { name: f.name, phone: f.phone, message: f.msg })
      .then(() => setDone(true))
      .catch((err: Error) => setErr({ msg: err.message }))
  }

  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <div className="pg-wrap">
        <h1 className="pg-title">تماس با ما</h1>
        <p className="pg-lead"><Phone size={15} /> <span dir="ltr">۰۲۱-۹۱۰۰-۰۰۰۰</span> · <Clock size={15} /> هر روز ۹ تا ۲۱</p>
        {done ? (
          <div className="pg-done" role="status"><CheckCircle2 size={48} /><h2>پیام شما ارسال شد</h2><p className="pg-note">در اولین فرصت پاسخ می‌دهیم.</p></div>
        ) : (
          <form className="fm-card" onSubmit={submit} noValidate>
            <div className="fm-grid">
              <div className="fm-field"><label htmlFor="cn">نام</label><input id="cn" value={f.name} onChange={set("name")} />{err.name && <em>{err.name}</em>}</div>
              <div className="fm-field"><label htmlFor="cp">موبایل</label><input id="cp" dir="ltr" inputMode="numeric" value={f.phone} onChange={set("phone")} />{err.phone && <em>{err.phone}</em>}</div>
              <div className="fm-field fm-wide"><label htmlFor="cm">پیام</label><textarea id="cm" rows={4} value={f.msg} onChange={set("msg")} />{err.msg && <em>{err.msg}</em>}</div>
            </div>
            <button className="btn-primary" type="submit">ارسال پیام</button>
          </form>
        )}
      </div>
      <StoreFooter />
    </main>
  )
}
