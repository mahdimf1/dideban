"use client"

import { useAuth } from "@/components/auth-provider"
import { AdminPage, Panel } from "@/components/admin/kit"
import { can } from "@/lib/permissions"

const REPORTS = [
  { type: "sales", title: "گزارش فروش", note: "همهٔ سفارش‌ها با تخفیف‌ها، ارسال و وضعیت", perm: "reports.read" },
  { type: "customers", title: "فهرست کاربران", note: "ایمیل، موبایل، نقش و تعداد سفارش", perm: "reports.read" },
  { type: "inventory", title: "موجودی انبار", note: "همهٔ کالاها با قیمت و موجودی فعلی", perm: "products.read" },
  { type: "movements", title: "حرکت‌های انبار", note: "تاریخچهٔ کامل ورود، خروج و تغییرات", perm: "products.read" },
] as const

export default function Page() {
  const { user } = useAuth()
  return (
    <AdminPage title="گزارش‌ها" subtitle="فایل CSV با فرمت سازگار با اکسل (فارسی درست نمایش داده می‌شود)">
      <Panel>
        <div className="table-scroll"><table>
          <thead><tr><th>گزارش</th><th>توضیح</th><th /></tr></thead>
          <tbody>{REPORTS.filter((r) => user && (can(user.role, r.perm) || (r.perm === "products.read" && can(user.role, "reports.read")))).map((r) => (
            <tr key={r.type}><td><b>{r.title}</b></td><td>{r.note}</td><td><a className="button primary-button" href={`/api/admin/reports?type=${r.type}`}>دریافت CSV</a></td></tr>
          ))}</tbody>
        </table></div>
      </Panel>
    </AdminPage>
  )
}
