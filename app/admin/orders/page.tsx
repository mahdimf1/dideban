"use client"

import { useState } from "react"
import Link from "next/link"
import { useAuth } from "@/components/auth-provider"
import { AdminPage, Field, Modal, Notice, OrderBadge, Pager, Panel, dbDate, money, useAction, useApi, useDebounced } from "@/components/admin/kit"
import { apiSend } from "@/lib/client-api"
import { ORDER_STATUSES, ORDER_STATUS_LABEL, TRANSITIONS, type OrderStatus } from "@/lib/order-status"
import { can, canSetOrderStatus } from "@/lib/permissions"
import { fa } from "@/lib/format"

type Row = {
  id: number; total_price: number; status: OrderStatus; created_at: string; recipient_name: string; recipient_phone: string
  province: string; city: string; address: string; carrier: string; tracking_code: string; email: string
}

export default function Page() {
  const { user } = useAuth()
  const role = user?.role ?? "user"
  const [status, setStatus] = useState("")
  const [q, setQ] = useState("")
  const [page, setPage] = useState(1)
  const [ship, setShip] = useState<Row | null>(null)
  const dq = useDebounced(q)
  const { data, error, loading, reload } = useApi<{ items: Row[]; total: number; size: number }>(
    `/api/admin/orders?page=${page}&size=15${status ? `&status=${status}` : ""}${dq ? `&q=${encodeURIComponent(dq)}` : ""}`,
  )
  const action = useAction(reload)

  return (
    <AdminPage title="سفارش‌ها" subtitle="پیگیری، تغییر وضعیت و ثبت اطلاعات ارسال">
      <Panel
        tools={
          <>
            <select className="dp-select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} aria-label="فیلتر وضعیت">
              <option value="">همه وضعیت‌ها</option>
              {ORDER_STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>)}
            </select>
            <label className="table-search"><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} placeholder="شماره، ایمیل، نام، موبایل، رهگیری…" aria-label="جستجو" /></label>
          </>
        }
      >
        {action.error && <p role="alert" className="dp-empty" style={{ color: "#e5484d" }}>{action.error}</p>}
        <div className="table-scroll">
          <table>
            <thead><tr><th>شماره</th><th>گیرنده</th><th>شهر</th><th>مبلغ</th><th>وضعیت</th><th>ارسال</th><th>زمان</th><th>عملیات</th></tr></thead>
            <tbody>
              {data?.items.map((o) => {
                const next = TRANSITIONS[o.status].filter((s) => canSetOrderStatus(role, s))
                return (
                  <tr key={o.id}>
                    <td><Link className="order-id" href={`/invoice/${o.id}`} dir="ltr">DB-{o.id}</Link></td>
                    <td>{o.recipient_name || "—"}<br /><small dir="ltr">{o.email}</small></td>
                    <td>{o.city || "—"}</td>
                    <td><b>{money(o.total_price)}</b></td>
                    <td><OrderBadge status={o.status} /></td>
                    <td>{o.tracking_code ? <span dir="ltr">{o.carrier} {o.tracking_code}</span> : "—"}</td>
                    <td>{dbDate(o.created_at)}</td>
                    <td>
                      {next.length > 0 && (
                        <select className="dp-select" aria-label={`تغییر وضعیت سفارش ${o.id}`} value="" disabled={action.busy}
                          onChange={(e) => {
                            const to = e.target.value
                            if (!to || (to === "cancelled" && !window.confirm("لغو سفارش؟ موجودی به انبار برمی‌گردد."))) return
                            void action.run(() => apiSend("PATCH", `/api/orders/${o.id}`, { status: to }))
                          }}>
                          <option value="">تغییر وضعیت…</option>
                          {next.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>)}
                        </select>
                      )}
                      {can(role, "orders.ship") && <button type="button" className="button secondary-button" style={{ marginInlineStart: 6 }} onClick={() => setShip(o)}>ارسال</button>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <Notice error={error} loading={loading && !data} empty={!loading && data?.items.length === 0} />
        <Pager page={page} size={data?.size ?? 15} total={data?.total ?? 0} onPage={setPage} />
        {data && <p className="dp-empty">{fa(data.total)} سفارش</p>}
      </Panel>
      {ship && <ShipDialog order={ship} onClose={() => setShip(null)} onSaved={() => { setShip(null); reload() }} />}
    </AdminPage>
  )
}

function ShipDialog({ order, onClose, onSaved }: { order: Row; onClose: () => void; onSaved: () => void }) {
  const [carrier, setCarrier] = useState(order.carrier || "تیپاکس")
  const [code, setCode] = useState(order.tracking_code)
  const a = useAction(onSaved)
  return (
    <Modal title={`اطلاعات ارسال DB-${order.id}`} onClose={onClose}>
      <p className="pg-note">{order.recipient_name} · {order.province}، {order.city}<br />{order.address}</p>
      <Field id="carrier" label="حامل"><select id="carrier" value={carrier} onChange={(e) => setCarrier(e.target.value)}><option>تیپاکس</option><option>پست پیشتاز</option><option>پیک موتوری</option><option>سایر</option></select></Field>
      <Field id="track" label="کد رهگیری"><input id="track" dir="ltr" value={code} onChange={(e) => setCode(e.target.value)} /></Field>
      {a.error && <em className="fm-err" role="alert">{a.error}</em>}
      <button type="button" className="button primary-button" disabled={a.busy} onClick={() => void a.run(() => apiSend("PATCH", `/api/orders/${order.id}`, { carrier, tracking_code: code }))}>ذخیره</button>
    </Modal>
  )
}
