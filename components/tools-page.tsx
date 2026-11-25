"use client"

import { useState } from "react"
import Link from "next/link"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { fa } from "@/lib/format"

const bitrates: Record<string, number> = { "2": 1, "4": 2, "5": 2.5, "8": 4 }

function Storage() {
  const [cams, setCams] = useState(8)
  const [mp, setMp] = useState("4")
  const [codec, setCodec] = useState("h265")
  const [days, setDays] = useState(30)
  const [mode, setMode] = useState("24")

  const mbps = bitrates[mp] * (codec === "h264" ? 1.8 : 1)
  const factor = mode === "24" ? 1 : 0.4
  const tb = (cams * mbps * 3600 * 24 * days * factor) / 8 / 1_000_000
  const disks = Math.max(1, Math.ceil(tb / 3.6))

  return (
    <section className="tool-card" aria-labelledby="t1">
      <h2 id="t1">محاسبه‌گر حجم هارد</h2>
      <div className="fm-grid">
        <div className="fm-field"><label htmlFor="s1">تعداد دوربین</label><input id="s1" type="number" min={1} max={64} value={cams} onChange={(e) => setCams(Math.max(1, +e.target.value))} /></div>
        <div className="fm-field"><label htmlFor="s2">رزولوشن</label><select id="s2" value={mp} onChange={(e) => setMp(e.target.value)}><option value="2">۲ مگاپیکسل</option><option value="4">۴ مگاپیکسل</option><option value="5">۵ مگاپیکسل</option><option value="8">۸ مگاپیکسل (4K)</option></select></div>
        <div className="fm-field"><label htmlFor="s3">کدک</label><select id="s3" value={codec} onChange={(e) => setCodec(e.target.value)}><option value="h265">H.265</option><option value="h264">H.264</option></select></div>
        <div className="fm-field"><label htmlFor="s4">روزهای ضبط</label><input id="s4" type="number" min={1} max={365} value={days} onChange={(e) => setDays(Math.max(1, +e.target.value))} /></div>
        <div className="fm-field fm-wide"><label htmlFor="s5">حالت ضبط</label><select id="s5" value={mode} onChange={(e) => setMode(e.target.value)}><option value="24">ضبط پیوسته ۲۴ ساعته</option><option value="motion">ضبط با تشخیص حرکت (حدود ۴۰٪)</option></select></div>
      </div>
      <div className="tool-result"><span>ظرفیت موردنیاز</span><strong>{fa(Math.round(tb * 10) / 10)} ترابایت</strong><small>حدود {fa(disks)} عدد هارد ۴ ترابایتی</small></div>
      <Link href="/products?cat=هارد و ذخیره‌سازی" className="btn-ghost">مشاهده هاردها</Link>
    </section>
  )
}

function Poe() {
  const [cams, setCams] = useState(8)
  const [watt, setWatt] = useState(8)
  const total = cams * watt
  const need = Math.ceil((total * 1.25) / 10) * 10
  const ports = cams <= 4 ? 4 : cams <= 8 ? 8 : cams <= 16 ? 16 : 24

  return (
    <section className="tool-card" aria-labelledby="t2">
      <h2 id="t2">محاسبه‌گر توان PoE</h2>
      <div className="fm-grid">
        <div className="fm-field"><label htmlFor="p1">تعداد دوربین</label><input id="p1" type="number" min={1} max={48} value={cams} onChange={(e) => setCams(Math.max(1, +e.target.value))} /></div>
        <div className="fm-field"><label htmlFor="p2">توان هر دوربین</label><select id="p2" value={watt} onChange={(e) => setWatt(+e.target.value)}><option value={5}>ثابت (حدود ۵ وات)</option><option value={8}>دام و بولت (حدود ۸ وات)</option><option value={13}>چرخان یا دارای گرمکن (حدود ۱۳ وات)</option><option value={25}>PTZ پرقدرت (حدود ۲۵ وات)</option></select></div>
      </div>
      <div className="tool-result"><span>مصرف کل</span><strong>{fa(total)} وات</strong><small>سوئیچ با حداقل {fa(need)} وات بودجه PoE و {fa(ports)} پورت پیشنهاد می‌شود (۲۵٪ حاشیه ایمنی).</small></div>
      <Link href="/products?cat=تجهیزات شبکه" className="btn-ghost">مشاهده سوئیچ‌ها</Link>
    </section>
  )
}

export default function ToolsPage() {
  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <div className="pg-wrap">
        <h1 className="pg-title">ابزارهای محاسبه</h1>
        <p className="pg-lead">قبل از خرید، نیاز واقعی سیستم‌تان را حساب کنید. مقادیر تخمینی‌اند و برای اجرای نهایی با کارشناس ما مشورت کنید.</p>
        <div className="tools-grid"><Storage /><Poe /></div>
      </div>
      <StoreFooter />
    </main>
  )
}
