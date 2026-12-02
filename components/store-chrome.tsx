"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ArrowLeft, BadgeCheck, Headphones, Menu, Search, ShieldCheck, ShoppingBag, Sparkles, Truck, X } from "lucide-react"
import ThemeToggle from "@/components/theme-toggle"
import { useAuth } from "@/components/auth-provider"
import { useCart } from "@/components/cart-provider"
import { fa } from "@/lib/format"

const links = [
  { href: "/", label: "خانه" },
  { href: "/products", label: "محصولات" },
  { href: "/#designer", label: "طراح سیستم" },
  { href: "/tools", label: "ابزارها" },
  { href: "/compare", label: "مقایسه" },
  { href: "/learn", label: "آموزش" },
  { href: "/install", label: "رزرو نصب" },
]

export function StoreHeader({ search, onSearch }: { search?: string; onSearch?: (value: string) => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [local, setLocal] = useState("")
  const pathname = usePathname()
  const router = useRouter()
  const { count } = useCart()
  const { user } = useAuth()
  const value = onSearch ? (search ?? "") : local
  const [hits, setHits] = useState<{ id: number; name: string; price: number }[]>([])
  const [focused, setFocused] = useState(false)

  // Suggestions from /api/search (Persian-aware). Only the async callback sets state.
  useEffect(() => {
    if (value.trim().length < 2) return
    const controller = new AbortController()
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(value.trim())}`, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : { items: [] }))
        .then((d: { items: { id: number; name: string; price: number }[] }) => setHits(d.items))
        .catch(() => {})
    }, 250)
    return () => {
      clearTimeout(t)
      controller.abort()
    }
  }, [value])
  const shown = focused && value.trim().length >= 2 ? hits : []

  return (
    <>
      <div className="announcement">
        <span><Sparkles size={13} /> پیشنهاد ویژه این هفته</span>
        <b>تا ۲۰٪ تخفیف روی پکیج‌های نظارتی</b>
        <Link href="/products">مشاهده پیشنهادها <ArrowLeft size={13} /></Link>
      </div>
      <header className="store-header">
        <Link href="/" className="store-logo" aria-label="دیدبان، صفحه اصلی">
          <span className="store-logo-mark"><ShieldCheck size={23} /></span>
          <span><b>دیدبان</b><small>امنیت، با یک نگاه</small></span>
        </Link>
        <nav className={`store-nav ${menuOpen ? "store-nav-open" : ""}`} aria-label="ناوبری اصلی">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={pathname === l.href ? "nav-current" : ""} aria-current={pathname === l.href ? "page" : undefined} onClick={() => setMenuOpen(false)}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="store-header-actions">
          <form
            className="store-search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              if (!onSearch) router.push(`/products?q=${encodeURIComponent(local.trim())}`)
            }}
          >
            <Search size={16} />
            <input value={value} onChange={(e) => (onSearch ? onSearch(e.target.value) : setLocal(e.target.value))} onFocus={() => setFocused(true)} onBlur={() => setTimeout(() => setFocused(false), 150)} placeholder="دنبال چه چیزی می‌گردید؟" aria-label="جستجوی محصولات" autoComplete="off" />
            {shown.length > 0 && (
              <ul className="search-suggest" role="listbox" aria-label="پیشنهادها">
                {shown.map((h) => <li key={h.id} role="option" aria-selected="false"><Link href={`/products/${h.id}`}>{h.name}</Link></li>)}
              </ul>
            )}
          </form>
          <ThemeToggle compact />
          <Link href="/account" className="store-cart" aria-label={user ? `حساب ${user.email}` : "ورود یا ثبت‌نام"}>
            <span>{user ? "حساب" : "ورود"}</span>
          </Link>
          <Link href="/cart" className="store-cart" aria-label={`سبد خرید، ${fa(count)} کالا`}>
            <ShoppingBag size={19} />
            <span>سبد خرید</span>
            <b>{fa(count)}</b>
          </Link>
          <button className="store-menu-button" aria-label={menuOpen ? "بستن منو" : "باز کردن منو"} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>
      <div className="trust-strip">
        <span><BadgeCheck size={15} /> ضمانت اصالت کالا</span><i />
        <span><Truck size={15} /> ارسال سریع به سراسر کشور</span><i />
        <span><Headphones size={15} /> مشاوره تخصصی رایگان</span><i />
        <span><ShieldCheck size={15} /> گارانتی معتبر شرکتی</span>
      </div>
    </>
  )
}

export function StoreFooter() {
  return (
    <footer className="store-footer" id="guides">
      <div className="footer-brand">
        <Link href="/" className="store-logo">
          <span className="store-logo-mark"><ShieldCheck size={22} /></span>
          <span><b>دیدبان</b><small>امنیت، با یک نگاه</small></span>
        </Link>
        <p>کنارتان هستیم تا با انتخابی مطمئن، امنیت را به خانه و محل کارتان بیاورید.</p>
      </div>
      <div className="footer-links">
        <b>خرید</b>
        <Link href="/products">همه محصولات</Link>
        <Link href="/cart">سبد خرید</Link>
        <Link href="/checkout">تسویه حساب</Link>
      </div>
      <div className="footer-links">
        <b>خدمات دیدبان</b>
        <Link href="/#designer">طراحی سیستم نظارتی</Link>
        <Link href="/tools">ابزارهای محاسبه</Link>
        <Link href="/install">رزرو نصب</Link>
        <Link href="/track">پیگیری سفارش</Link>
        <Link href="/partner">همکاری و خرید سازمانی</Link>
        <Link href="/contact">تماس با ما</Link>
        <Link href="/terms">قوانین و مقررات</Link>
        <Link href="/privacy">حریم خصوصی</Link>
        <Link href="/admin">ورود مدیران</Link>
      </div>
      <div className="footer-contact">
        <b>پشتیبان انتخاب شما</b>
        <span>هر روز، ۹ تا ۲۱</span>
        <a href="tel:02191000000" dir="ltr">۰۲۱-۹۱۰۰-۰۰۰۰</a>
      </div>
      <div className="footer-bottom">
        <span>© ۱۴۰۵ دیدبان؛ همه حقوق محفوظ است.</span>
        <span><ShieldCheck size={14} /> خرید امن و مطمئن</span>
      </div>
    </footer>
  )
}
