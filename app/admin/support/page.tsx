"use client"

import { useState } from "react"
import { AdminPage, Badge, Modal, Notice, Panel, dbDate, useAction, useApi } from "@/components/admin/kit"
import { apiSend } from "@/lib/client-api"

type Ticket = { id: number; subject: string; status: "open" | "answered" | "closed"; created_at: string; updated_at: string; email: string }
type Msg = { id: number; is_staff: number; body: string; created_at: string }
const LABEL = { open: "باز", answered: "پاسخ داده شده", closed: "بسته" } as const
const TONE = { open: "amber", answered: "blue", closed: "green" } as const

export default function Page() {
  const [status, setStatus] = useState("")
  const [open, setOpen] = useState<Ticket | null>(null)
  const tickets = useApi<{ items: Ticket[] }>(`/api/tickets?all=1&size=50${status ? `&status=${status}` : ""}`)
  const contact = useApi<{ items: { id: number; name: string; phone: string; message: string; handled: number; created_at: string }[] }>("/api/admin/contact?size=30")
  const done = useAction(contact.reload)

  return (
    <AdminPage title="تیکت‌ها و پیام‌ها" subtitle="پشتیبانی مشتریان و پیام‌های فرم تماس">
      <Panel title="تیکت‌ها" tools={<select className="dp-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="فیلتر وضعیت"><option value="">همه</option><option value="open">باز</option><option value="answered">پاسخ داده شده</option><option value="closed">بسته</option></select>}>
        <div className="table-scroll"><table>
          <thead><tr><th>شماره</th><th>موضوع</th><th>کاربر</th><th>وضعیت</th><th>آخرین تغییر</th><th /></tr></thead>
          <tbody>{tickets.data?.items.map((t) => (
            <tr key={t.id}><td className="order-id">T-{t.id}</td><td>{t.subject}</td><td dir="ltr">{t.email}</td><td><Badge tone={TONE[t.status]}>{LABEL[t.status]}</Badge></td><td>{dbDate(t.updated_at)}</td>
              <td><button type="button" className="button secondary-button" onClick={() => setOpen(t)}>مشاهده و پاسخ</button></td></tr>
          ))}</tbody>
        </table></div>
        <Notice error={tickets.error} loading={tickets.loading && !tickets.data} empty={!tickets.loading && tickets.data?.items.length === 0} />
      </Panel>
      <Panel title="پیام‌های فرم تماس">
        <div className="table-scroll"><table>
          <thead><tr><th>نام</th><th>موبایل</th><th>پیام</th><th>زمان</th><th /></tr></thead>
          <tbody>{contact.data?.items.map((m) => (
            <tr key={m.id}><td>{m.name}</td><td dir="ltr">{m.phone}</td><td style={{ maxWidth: 360, whiteSpace: "pre-wrap" }}>{m.message}</td><td>{dbDate(m.created_at)}</td>
              <td>{m.handled ? <Badge tone="green">بررسی شد</Badge> : <button type="button" className="button secondary-button" disabled={done.busy} onClick={() => void done.run(() => apiSend("PATCH", "/api/admin/contact", { id: m.id }))}>بررسی شد</button>}</td></tr>
          ))}</tbody>
        </table></div>
        <Notice error={contact.error} loading={contact.loading && !contact.data} empty={!contact.loading && contact.data?.items.length === 0} />
      </Panel>
      {open && <Thread ticket={open} onClose={() => { setOpen(null); tickets.reload() }} />}
    </AdminPage>
  )
}

function Thread({ ticket, onClose }: { ticket: Ticket; onClose: () => void }) {
  const { data, reload } = useApi<{ messages: Msg[] }>(`/api/tickets/${ticket.id}`)
  const [body, setBody] = useState("")
  const a = useAction(() => { setBody(""); reload() })
  return (
    <Modal title={`T-${ticket.id}: ${ticket.subject}`} onClose={onClose}>
      <div style={{ display: "grid", gap: 8, maxHeight: 280, overflow: "auto" }}>
        {data?.messages.map((m) => (
          <div key={m.id} style={{ padding: 10, borderRadius: 10, background: m.is_staff ? "rgba(23,105,255,.1)" : "rgba(127,127,127,.12)" }}>
            <small>{m.is_staff ? "پشتیبان" : "مشتری"} · {dbDate(m.created_at)}</small>
            <p style={{ margin: "4px 0 0", whiteSpace: "pre-wrap" }}>{m.body}</p>
          </div>
        ))}
      </div>
      <textarea aria-label="پاسخ" rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="پاسخ شما…" />
      {a.error && <em className="fm-err" role="alert">{a.error}</em>}
      <div className="heading-actions">
        <button type="button" className="button primary-button" disabled={a.busy || body.trim().length < 2} onClick={() => void a.run(() => apiSend("POST", `/api/tickets/${ticket.id}`, { body }))}>ارسال پاسخ</button>
        <button type="button" className="button secondary-button" onClick={() => void apiSend("PATCH", `/api/tickets/${ticket.id}`, { status: "closed" }).then(onClose)}>بستن تیکت</button>
      </div>
    </Modal>
  )
}
