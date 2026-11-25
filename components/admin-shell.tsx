"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowLeft, Bell, Camera, ChevronDown, CreditCard, FileText, Headphones, LayoutDashboard, LifeBuoy,
  Menu, Package, Search, Settings2, Shield, ShoppingCart, Truck, Users, Wallet, X,
} from "lucide-react"
import ThemeToggle from "@/components/theme-toggle"

const navGroups = [
  { title: "مدیریت فروشگاه", items: [
    { label: "داشبورد", href: "/admin", icon: LayoutDashboard },
    { label: "سفارش‌ها", href: "/admin/orders", icon: ShoppingCart, count: "۶" },
    { label: "محصولات", href: "/admin/products", icon: Camera },
    { label: "انبار و موجودی", href: "/admin/inventory", icon: Package, alert: true },
  ]},
  { title: "ارتباط با مشتری", items: [
    { label: "مشتریان", href: "/admin/customers", icon: Users },
    { label: "خدمات و گارانتی", href: "/admin/warranty", icon: Shield },
    { label: "تیکت‌های پشتیبانی", href: "/admin/support", icon: Headphones, count: "۲" },
  ]},
  { title: "مالی، ارسال و گزارش", items: [
    { label: "تراکنش‌ها", href: "/admin/finance", icon: CreditCard },
    { label: "ارسال و رهگیری", href: "/admin/shipping", icon: Truck },
    { label: "گزارش‌ها", href: "/admin/reports", icon: FileText },
  ]},
]

const all = [...navGroups.flatMap((g) => g.items), { label: "تنظیمات", href: "/admin/settings" }]

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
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
          {navGroups.map((g) => (
            <div className="nav-group" key={g.title}>
              <div className="nav-label">{g.title}</div>
              {g.items.map(({ label, href, icon: Icon, count, alert }: { label: string; href: string; icon: typeof Package; count?: string; alert?: boolean }) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} className={`nav-link ${isActive(href) ? "active" : ""}`} aria-current={isActive(href) ? "page" : undefined}>
                  <Icon size={18} /><span>{label}</span>
                  {count && <span className={`nav-count ${isActive(href) ? "selected-count" : ""}`}>{count}</span>}
                  {alert && <i className="nav-alert" />}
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
          <Link href="/admin/settings" onClick={() => setOpen(false)} className={`nav-link settings-link ${isActive("/admin/settings") ? "active" : ""}`}><Settings2 size={18} /><span>تنظیمات</span></Link>
          <div className="profile">
            <div className="profile-avatar">م</div>
            <div className="profile-info"><b>محمد امینی</b><span>مدیر کل</span></div>
            <Wallet size={19} className="muted" />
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
              <div className="top-avatar">م</div>
            </div>
          </header>
          {children}
        </main>
      </div>
    </div>
  )
}
