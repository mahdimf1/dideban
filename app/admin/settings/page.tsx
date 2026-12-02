"use client"

import { useAuth } from "@/components/auth-provider"
import { AdminPage, Panel } from "@/components/admin/kit"
import { ROLE_LABEL } from "@/lib/permissions"

const PERM_LABEL: Record<string, string> = {
  "stats.read": "مشاهده داشبورد", "orders.read": "مشاهده سفارش‌ها", "orders.status": "تأیید پرداخت و لغو", "orders.ship": "آماده‌سازی و ارسال",
  "products.read": "مشاهده کالاها", "products.write": "ویرایش کالا و قیمت", "inventory.write": "تغییر موجودی", "customers.read": "مشاهده مشتریان",
  "customers.roles": "تغییر نقش کاربران", "tickets.manage": "پاسخ به تیکت‌ها", "reviews.moderate": "تأیید نظرات", "partners.manage": "بررسی همکاران", "reports.read": "گزارش‌های مالی",
}

export default function Page() {
  const { user, permissions, logout } = useAuth()
  return (
    <AdminPage title="حساب من" subtitle="نقش و دسترسی‌های شما در پنل">
      <Panel>
        <div style={{ padding: 16, display: "grid", gap: 10 }}>
          <p><b dir="ltr">{user?.email}</b> · {user ? ROLE_LABEL[user.role] : ""}</p>
          <ul>{permissions.map((p) => <li key={p}>{PERM_LABEL[p] ?? p}</li>)}</ul>
          <button type="button" className="button secondary-button" style={{ width: "fit-content" }} onClick={() => void logout()}>خروج از حساب</button>
        </div>
      </Panel>
    </AdminPage>
  )
}
