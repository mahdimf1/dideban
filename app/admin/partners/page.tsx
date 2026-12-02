"use client"

import { AdminPage, Badge, Notice, Panel, dbDate, useAction, useApi } from "@/components/admin/kit"
import { apiSend } from "@/lib/client-api"
import { PARTNER_DISCOUNT } from "@/lib/pricing"
import { fa } from "@/lib/format"

type Row = { id: number; company: string; name: string; phone: string; kind: string; status: "pending" | "approved" | "rejected"; created_at: string; email: string }
const TONE = { pending: "amber", approved: "green", rejected: "red" } as const
const LABEL = { pending: "در انتظار", approved: "تأیید شده", rejected: "رد شده" } as const

export default function Page() {
  const { data, error, loading, reload } = useApi<{ items: Row[] }>("/api/admin/partners")
  const a = useAction(reload)
  return (
    <AdminPage title="درخواست‌های همکاری" subtitle={`همکار تأییدشده ${fa(Math.round(PARTNER_DISCOUNT * 100))}٪ تخفیف همکاری روی سفارش‌هایش می‌گیرد`}>
      {a.error && <p role="alert" style={{ color: "#e5484d" }}>{a.error}</p>}
      <Panel>
        <div className="table-scroll"><table>
          <thead><tr><th>نام</th><th>شرکت</th><th>نوع</th><th>موبایل</th><th>حساب</th><th>وضعیت</th><th>زمان</th><th /></tr></thead>
          <tbody>{data?.items.map((r) => (
            <tr key={r.id}><td>{r.name}</td><td>{r.company || "—"}</td><td>{r.kind}</td><td dir="ltr">{r.phone}</td><td dir="ltr">{r.email}</td><td><Badge tone={TONE[r.status]}>{LABEL[r.status]}</Badge></td><td>{dbDate(r.created_at)}</td>
              <td>{r.status === "pending" && <><button type="button" className="button primary-button" disabled={a.busy} onClick={() => void a.run(() => apiSend("PATCH", "/api/admin/partners", { id: r.id, status: "approved" }))}>تأیید</button>{" "}<button type="button" className="button secondary-button" disabled={a.busy} onClick={() => void a.run(() => apiSend("PATCH", "/api/admin/partners", { id: r.id, status: "rejected" }))}>رد</button></>}</td></tr>
          ))}</tbody>
        </table></div>
        <Notice error={error} loading={loading && !data} empty={!loading && data?.items.length === 0} />
      </Panel>
    </AdminPage>
  )
}
