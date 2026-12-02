"use client"

import { useState } from "react"
import { useAuth } from "@/components/auth-provider"
import { AdminPage, Notice, Panel, dbDate, useApi } from "@/components/admin/kit"
import { StockDialog, type AdminProduct } from "@/components/admin/product-dialogs"
import { can } from "@/lib/permissions"
import { fa } from "@/lib/format"

const REASON: Record<string, string> = { order: "سفارش", order_cancelled: "لغو سفارش", order_expired: "انقضای سفارش", initial: "موجودی اولیه", manual: "دستی" }

export default function Page() {
  const { user } = useAuth()
  const role = user?.role ?? "user"
  const [stock, setStock] = useState<AdminProduct | null>(null)
  const low = useApi<{ items: AdminProduct[]; total: number; lowThreshold: number }>("/api/admin/products?low=1&size=50")
  const mov = useApi<{ items: { id: number; name: string; delta: number; reason: string; note: string; created_at: string; by_email: string | null }[] }>("/api/admin/movements?size=30")
  const refresh = () => { low.reload(); mov.reload() }

  return (
    <AdminPage title="انبار و موجودی" subtitle="کالاهای کم‌موجودی و تاریخچهٔ حرکت‌های انبار"
      actions={<a className="button secondary-button" href="/api/admin/reports?type=inventory">خروجی اکسل موجودی</a>}>
      <Panel title={`کم‌موجودی (${fa(low.data?.total ?? 0)} کالا، حد: ${fa(low.data?.lowThreshold ?? 5)})`}>
        <div className="table-scroll"><table>
          <thead><tr><th>کد</th><th>کالا</th><th>موجودی</th><th /></tr></thead>
          <tbody>{low.data?.items.map((p) => (
            <tr key={p.id}><td dir="ltr">{p.sku ?? p.id}</td><td>{p.name}</td><td><span className="dp-low">{fa(p.stock)}</span></td>
              <td>{can(role, "inventory.write") && <button type="button" className="button secondary-button" onClick={() => setStock(p)}>تغییر موجودی</button>}</td></tr>
          ))}</tbody>
        </table></div>
        <Notice error={low.error} loading={low.loading && !low.data} empty={!low.loading && low.data?.items.length === 0} />
      </Panel>
      <Panel title="آخرین حرکت‌های انبار">
        <div className="table-scroll"><table>
          <thead><tr><th>زمان</th><th>کالا</th><th>تغییر</th><th>دلیل</th><th>کاربر</th></tr></thead>
          <tbody>{mov.data?.items.map((m) => (
            <tr key={m.id}><td>{dbDate(m.created_at)}</td><td>{m.name}</td><td dir="ltr" style={{ color: m.delta < 0 ? "#e5484d" : "#12a150", fontWeight: 700 }}>{m.delta > 0 ? "+" : ""}{fa(m.delta)}</td><td>{REASON[m.reason] ?? m.reason}{m.note ? ` · ${m.note}` : ""}</td><td dir="ltr">{m.by_email ?? "—"}</td></tr>
          ))}</tbody>
        </table></div>
        <Notice error={mov.error} loading={mov.loading && !mov.data} empty={!mov.loading && mov.data?.items.length === 0} />
      </Panel>
      {stock && <StockDialog product={stock} onClose={() => setStock(null)} onSaved={() => { setStock(null); refresh() }} />}
    </AdminPage>
  )
}
