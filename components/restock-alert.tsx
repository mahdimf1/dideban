"use client"

import { useState } from "react"
import { apiSend } from "@/lib/client-api"

export default function RestockAlert({ productId }: { productId: number }) {
  const [phone, setPhone] = useState("")
  const [msg, setMsg] = useState("")
  const [busy, setBusy] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      await apiSend("POST", "/api/stock-alerts", { product_id: productId, phone })
      setMsg("ثبت شد؛ هنگام موجودشدن پیامک می‌دهیم.")
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "ثبت ناموفق بود.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="fm-card" onSubmit={submit} style={{ marginTop: 16 }}>
      <p><b>این کالا فعلاً ناموجود است.</b> شماره‌تان را بدهید تا هنگام موجودشدن خبر دهیم.</p>
      <div className="fm-field"><label htmlFor="ra">شماره موبایل</label><input id="ra" dir="ltr" inputMode="numeric" placeholder="09121234567" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
      <button className="btn-primary" type="submit" disabled={busy}>خبرم کنید</button>
      <p role="status" className="pg-note">{msg}</p>
    </form>
  )
}
