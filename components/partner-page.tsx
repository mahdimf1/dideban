"use client"

import { useState } from "react"
import { BadgePercent, CheckCircle2, FileText, Landmark } from "lucide-react"
import Link from "next/link"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { useAuth } from "@/components/auth-provider"
import { apiSend } from "@/lib/client-api"
import { PARTNER_DISCOUNT } from "@/lib/pricing"

const perks = [
  { icon: BadgePercent, t: "قیمت ویژه همکاران", d: `${Math.round(PARTNER_DISCOUNT * 100)} درصد تخفیف همکاری روی همهٔ سفارش‌ها پس از تأیید حساب.` },
  { icon: FileText, t: "پیش‌فاکتور رسمی", d: "صدور سریع پیش‌فاکتور و فاکتور رسمی با مالیات." },
  { icon: Landmark, t: "خرید اعتباری", d: "امکان خرید اعتباری و چک پس از تأیید حساب." },
]

export default function PartnerPage() {
  const { user } = useAuth()
  const [f, setF] = useState({ company: "", name: "", phone: "", type: "نصاب و پیمانکار" })
  const [err, setErr] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value })

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.name.trim().length < 3) er.name = "نام را وارد کنید."
    if (!/^09\d{9}$/.test(f.phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))))) er.phone = "شماره موبایل معتبر نیست."
    setErr(er)
    if (Object.keys(er).length) return
    apiSend("POST", "/api/partner-requests", { company: f.company, name: f.name, phone: f.phone, kind: f.type })
      .then(() => setDone(true))
      .catch((err: Error) => setErr({ name: err.message }))
  }

  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <div className="pg-wrap">
        <h1 className="pg-title">همکاری و خرید سازمانی</h1>
        <p className="pg-lead">اگر نصاب، پیمانکار، فروشنده یا شرکت هستید، حساب همکار بگیرید.</p>
        <div className="learn-grid">{perks.map(({ icon: I, t, d }) => <div key={t} className="learn-card"><I size={26} /><h2>{t}</h2><p>{d}</p></div>)}</div>
        {done ? (
          <div className="pg-done" role="status"><CheckCircle2 size={48} /><h2>درخواست شما ثبت شد</h2><p className="pg-note">پس از بررسی، کارشناس فروش با شما تماس می‌گیرد.</p></div>
        ) : !user ? (
          <p className="pg-note"><Link href="/account?next=/partner">وارد حساب خود شوید</Link> تا درخواست همکاری ثبت کنید.</p>
        ) : (
          <form className="fm-card partner-form" onSubmit={submit} noValidate>
            <legend>درخواست حساب همکار</legend>
            <div className="fm-grid">
              <div className="fm-field"><label htmlFor="pc">نام شرکت یا مجموعه (اختیاری)</label><input id="pc" value={f.company} onChange={set("company")} /></div>
              <div className="fm-field"><label htmlFor="pn">نام و نام خانوادگی</label><input id="pn" value={f.name} onChange={set("name")} />{err.name && <em>{err.name}</em>}</div>
              <div className="fm-field"><label htmlFor="pp">موبایل</label><input id="pp" dir="ltr" inputMode="numeric" value={f.phone} onChange={set("phone")} />{err.phone && <em>{err.phone}</em>}</div>
              <div className="fm-field"><label htmlFor="pt">نوع فعالیت</label><select id="pt" value={f.type} onChange={set("type")}><option>نصاب و پیمانکار</option><option>فروشنده</option><option>شرکت و سازمان</option></select></div>
            </div>
            <button className="btn-primary" type="submit">ارسال درخواست</button>
          </form>
        )}
      </div>
      <StoreFooter />
    </main>
  )
}
