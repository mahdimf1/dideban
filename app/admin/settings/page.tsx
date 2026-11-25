"use client"
import { useState } from "react"

export default function Page() {
  const [v, setV] = useState({ name: "دیدبان شاپ", phone: "02191000000", free: "10000000", tax: "10" })
  const [saved, setSaved] = useState(false)
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => { setV({ ...v, [k]: e.target.value }); setSaved(false) }
  return (
    <div className="page-content">
      <div className="page-heading"><div><h1>تنظیمات</h1><p>اطلاعات فروشگاه و قوانین ارسال و مالیات</p></div></div>
      <form className="panel dp-settings" onSubmit={(e) => { e.preventDefault(); setSaved(true) }}>
        <div className="fm-field"><label htmlFor="a">نام فروشگاه</label><input id="a" value={v.name} onChange={set("name")} /></div>
        <div className="fm-field"><label htmlFor="b">تلفن پشتیبانی</label><input id="b" dir="ltr" value={v.phone} onChange={set("phone")} /></div>
        <div className="fm-field"><label htmlFor="c">حداقل خرید برای ارسال رایگان (تومان)</label><input id="c" type="number" value={v.free} onChange={set("free")} /></div>
        <div className="fm-field"><label htmlFor="d">مالیات بر ارزش افزوده (٪)</label><input id="d" type="number" value={v.tax} onChange={set("tax")} /></div>
        <button className="button primary-button" type="submit">ذخیره تنظیمات</button>
        <p role="status" className="pg-note">{saved ? "تنظیمات ذخیره شد (نمایشی؛ در نسخه نهایی در پایگاه داده ثبت می‌شود)." : ""}</p>
      </form>
    </div>
  )
}
