"use client"

import { useState } from "react"
import { useAuth } from "@/components/auth-provider"
import { AdminPage, Badge, Notice, Pager, Panel, dbDate, money, useAction, useApi, useDebounced } from "@/components/admin/kit"
import { apiSend } from "@/lib/client-api"
import { ROLES, ROLE_LABEL, can, type Role } from "@/lib/permissions"
import { fa } from "@/lib/format"

type Row = { id: number; email: string; phone: string | null; name: string; role: Role; created_at: string; orders: number; spent: number }

export default function Page() {
  const { user } = useAuth()
  const canRoles = !!user && can(user.role, "customers.roles")
  const [q, setQ] = useState("")
  const [role, setRole] = useState("")
  const [page, setPage] = useState(1)
  const dq = useDebounced(q)
  const { data, error, loading, reload } = useApi<{ items: Row[]; total: number; size: number }>(
    `/api/admin/customers?page=${page}&size=20${role ? `&role=${role}` : ""}${dq ? `&q=${encodeURIComponent(dq)}` : ""}`,
  )
  const a = useAction(reload)

  return (
    <AdminPage title="مشتریان و کاربران" subtitle="مشتریان، همکاران و کارکنان؛ نقش‌ها فقط توسط مدیر کل تغییر می‌کنند"
      actions={<a className="button secondary-button" href="/api/admin/reports?type=customers">خروجی اکسل</a>}>
      <Panel tools={<>
        <select className="dp-select" value={role} onChange={(e) => { setRole(e.target.value); setPage(1) }} aria-label="فیلتر نقش"><option value="">همه نقش‌ها</option>{ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select>
        <label className="table-search"><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} placeholder="ایمیل، موبایل، نام…" aria-label="جستجو" /></label>
      </>}>
        {a.error && <p role="alert" className="dp-empty" style={{ color: "#e5484d" }}>{a.error}</p>}
        <div className="table-scroll"><table>
          <thead><tr><th>کاربر</th><th>موبایل</th><th>نقش</th><th>سفارش‌ها</th><th>جمع خرید</th><th>عضویت</th></tr></thead>
          <tbody>{data?.items.map((u) => (
            <tr key={u.id}>
              <td dir="ltr">{u.email.endsWith("@phone.dideban.local") ? "—" : u.email}</td>
              <td dir="ltr">{u.phone ?? "—"}</td>
              <td>{canRoles && u.id !== user?.id ? (
                <select className="dp-select" value={u.role} aria-label={`نقش ${u.email}`} disabled={a.busy}
                  onChange={(e) => window.confirm(`نقش به «${ROLE_LABEL[e.target.value as Role]}» تغییر کند؟`) && void a.run(() => apiSend("PATCH", `/api/admin/customers/${u.id}`, { role: e.target.value }))}>
                  {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                </select>) : <Badge tone={u.role === "user" ? "blue" : "purple"}>{ROLE_LABEL[u.role]}</Badge>}</td>
              <td>{fa(u.orders)}</td><td>{money(u.spent)}</td><td>{dbDate(u.created_at)}</td>
            </tr>
          ))}</tbody>
        </table></div>
        <Notice error={error} loading={loading && !data} empty={!loading && data?.items.length === 0} />
        <Pager page={page} size={data?.size ?? 20} total={data?.total ?? 0} onPage={setPage} />
      </Panel>
    </AdminPage>
  )
}
