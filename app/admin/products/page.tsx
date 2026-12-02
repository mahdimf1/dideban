"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { useAuth } from "@/components/auth-provider"
import { AdminPage, Notice, Pager, Panel, money, useAction, useApi, useDebounced } from "@/components/admin/kit"
import { ProductDialog, StockDialog, type AdminProduct } from "@/components/admin/product-dialogs"
import { apiSend } from "@/lib/client-api"
import { can } from "@/lib/permissions"
import { fa } from "@/lib/format"

export default function Page() {
  const { user } = useAuth()
  const role = user?.role ?? "user"
  const [q, setQ] = useState("")
  const [low, setLow] = useState(false)
  const [page, setPage] = useState(1)
  const [edit, setEdit] = useState<AdminProduct | null | "new">(null)
  const [stock, setStock] = useState<AdminProduct | null>(null)
  const dq = useDebounced(q)
  const { data, error, loading, reload } = useApi<{ items: AdminProduct[]; total: number; size: number; lowThreshold: number }>(
    `/api/admin/products?page=${page}&size=20${low ? "&low=1" : ""}${dq ? `&q=${encodeURIComponent(dq)}` : ""}`,
  )
  const del = useAction(reload)

  return (
    <AdminPage title="محصولات" subtitle="قیمت، مشخصات و موجودی کالاها"
      actions={can(role, "products.write") ? <button type="button" className="button primary-button" onClick={() => setEdit("new")}><Plus size={16} />افزودن محصول</button> : undefined}>
      <Panel tools={<>
        <label className="pg-check" style={{ display: "flex", gap: 6, alignItems: "center" }}><input type="checkbox" checked={low} onChange={(e) => { setLow(e.target.checked); setPage(1) }} />فقط کم‌موجودی</label>
        <label className="table-search"><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} placeholder="نام یا کد کالا…" aria-label="جستجو" /></label>
      </>}>
        {del.error && <p role="alert" className="dp-empty" style={{ color: "#e5484d" }}>{del.error}</p>}
        <div className="table-scroll">
          <table>
            <thead><tr><th>کد</th><th>نام</th><th>دسته</th><th>قیمت</th><th>موجودی</th><th>عملیات</th></tr></thead>
            <tbody>
              {data?.items.map((p) => (
                <tr key={p.id}>
                  <td dir="ltr">{p.sku ?? p.id}</td>
                  <td>{p.name}</td>
                  <td>{p.category || "—"}</td>
                  <td><b>{money(p.price)}</b></td>
                  <td><span className={p.stock <= (data.lowThreshold ?? 5) ? "dp-low" : ""}>{fa(p.stock)}{p.stock <= (data.lowThreshold ?? 5) ? " · کمبود" : ""}</span></td>
                  <td>
                    {can(role, "products.write") && <button type="button" className="button secondary-button" onClick={() => setEdit(p)}>ویرایش</button>}{" "}
                    {can(role, "inventory.write") && <button type="button" className="button secondary-button" onClick={() => setStock(p)}>موجودی</button>}{" "}
                    {can(role, "products.write") && <button type="button" className="dp-del" aria-label={`حذف ${p.name}`} onClick={() => window.confirm(`«${p.name}» حذف شود؟`) && void del.run(() => apiSend("DELETE", `/api/admin/products/${p.id}`))}>✕</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Notice error={error} loading={loading && !data} empty={!loading && data?.items.length === 0} />
        <Pager page={page} size={data?.size ?? 20} total={data?.total ?? 0} onPage={setPage} />
      </Panel>
      {edit && <ProductDialog product={edit === "new" ? null : edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload() }} />}
      {stock && <StockDialog product={stock} onClose={() => setStock(null)} onSaved={() => { setStock(null); reload() }} />}
    </AdminPage>
  )
}
