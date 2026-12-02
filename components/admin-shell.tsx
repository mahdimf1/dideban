"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowLeft, Bell, Camera, ChevronDown, CreditCard, FileText, Headphones, LayoutDashboard, LifeBuoy,
  Menu, Package, Search, Settings2, Shield, ShoppingCart, Truck, Users, Wallet, X,
} from "lucide-react"
import ThemeToggle from "@/components/theme-toggle"
import { useAuth } from "@/components/auth-provider"
import { ROLE_LABEL, type Permission } from "@/lib/permissions"

type NavItem = { label: string; href: string; icon: typeof Package; perms: Permission[] }
const navGroups: { title: string; items: NavItem[] }[] = [
  { title: "مدیریت فروشگاه", items: [
    { label: "داشبورد", href: "/admin", icon: LayoutDashboard, perms: ["stats.read"] },
    { label: "سفارش‌ها", href: "/admin/orders", icon: ShoppingCart, perms: ["orders.read"] },
    { label: "محصولات", href: "/admin/products", icon: Camera, perms: ["products.read"] },
    { label: "انبار و موجودی", href: "/admin/inventory", icon: Package, perms: ["products.read"] },
  ]},
  { title: "ارتباط با مشتری", items: [
    { label: "مشتریان", href: "/admin/customers", icon: Users, perms: ["customers.read"] },
    { label: "تیکت‌ها و پیام‌ها", href: "/admin/support", icon: Headphones, perms: ["tickets.manage"] },
    { label: "نظرات و پرسش‌ها", href: "/admin/moderation", icon: Shield, perms: ["reviews.moderate"] },
    { label: "همکاران", href: "/admin/partners", icon: Wallet, perms: ["partners.manage"] },
  ]},
  { title: "گزارش", items: [
    { label: "گزارش‌ها", href: "/admin/reports", icon: FileText, perms: ["reports.read", "products.read"] },
  ]},
]

const all = [...navGroups.flatMap((g) => g.items), { label: "حساب من", href: "/admin/settings" }]

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { user, permissions, logout } = useAuth()
  const allowed = (perms: Permission[]) => perms.some((p) => permissions.includes(p))
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href))
  const current = all.find((i) => isActive(i.href))?.label ?? "پنل مدیریت"

  return (
    <div className="admin-shell" dir="rtl">
      {open && <button aria-label="بستن منو" onClick={() => setOpen(false)} className="sidebar-scrim" />}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`} dir="rtl">
        <div className="brand">
          <div className="brand-mark"><Shield size={20} strokeWidth={2.3} /></div>
          <div><strong>دیدبان</strong><span>پنل مدیریت فروشگاه</span></div>
          <button className="icon-button sidebar-close" aria-label="بستن منو" onClick={() => setOpen(false)}><X size={18} /></button>
        </div>
        <div className="store-switch">
          <div className="store-avatar"><Camera size={17} /></div>
          <div className="store-copy"><b>دیدبان شاپ</b><span>فروشگاه اصلی</span></div>
          <ChevronDown size={15} className="muted" />
        </div>
        <nav className="nav-scroll" aria-label="منوی مدیریت">
          {navGroups.map((g) => ({ ...g, items: g.items.filter((i) => allowed(i.perms)) })).filter((g) => g.items.length > 0).map((g) => (
            <div className="nav-group" key={g.title}>
              <div className="nav-label">{g.title}</div>
              {g.items.map(({ label, href, icon: Icon }) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} className={`nav-link ${isActive(href) ? "active" : ""}`} aria-current={isActive(href) ? "page" : undefined}>
                  <Icon size={18} /><span>{label}</span>
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link href="/" className="support-card">
            <div className="support-icon"><LifeBuoy size={17} /></div>
            <div><b>مشاهده فروشگاه</b><span>نمای مشتریان</span></div>
            <ArrowLeft size={15} />
          </Link>
          <Link href="/admin/settings" onClick={() => setOpen(false)} className={`nav-link settings-link ${isActive("/admin/settings") ? "active" : ""}`}><Settings2 size={18} /><span>حساب من</span></Link>
          <div className="profile">
            <div className="profile-avatar">{(user?.name || user?.email || "?").slice(0, 1).toUpperCase()}</div>
            <div className="profile-info"><b dir="ltr">{user?.name || user?.email}</b><span>{user ? ROLE_LABEL[user.role] : ""}</span></div>
            <button type="button" className="icon-button" aria-label="خروج" onClick={() => void logout()}><X size={16} /></button>
          </div>
        </div>
      </aside>
      <div className="content-shell">
        <main className="main-content" dir="rtl">
          <header className="topbar">
            <div className="topbar-right">
              <button className="icon-button mobile-menu" aria-label="باز کردن منو" onClick={() => setOpen(true)}><Menu size={20} /></button>
              <div className="breadcrumb"><span>فروشگاه</span><b>/</b><strong>{current}</strong></div>
            </div>
            <div className="topbar-actions">
              <label className="global-search"><Search size={17} /><input aria-label="جستجو در پنل" placeholder="جستجو در پنل..." /></label>
              <ThemeToggle compact />
              <button className="icon-button notif-button" aria-label="اعلان‌ها"><Bell size={19} /><i /></button>
              <div className="top-avatar">{(user?.name || user?.email || "?").slice(0, 1).toUpperCase()}</div>
            </div>
          </header>
          {children}
        </main>
      </div>
    </div>
  )
}
