"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import TodayLabel from "@/components/today-label"
import { persianDate } from "@/lib/format"
import ThemeToggle from "@/components/theme-toggle"
import {
  Activity, AlertTriangle, ArrowDownLeft, ArrowLeft, ArrowUpLeft, ArrowUpRight,
  Bell, Boxes, CalendarDays, Camera, Check, ChevronDown, CircleHelp, ClipboardList,
  CreditCard, Download, FileText, Headphones, LayoutDashboard, LifeBuoy, Menu,
  MoreHorizontal, Package, Plus, Search, Settings2, Shield, ShoppingBag, ShoppingCart,
  Truck, Users, Wallet, X,
} from "lucide-react"

const orders = [
  { id: "#ORD-2841", customer: "آرمان رضایی", initials: "آر", product: "دوربین داهوا ۵ مگاپیکسل", amount: "۱۲,۸۵۰,۰۰۰", status: "در حال ارسال", tone: "blue", date: "امروز، ۱۰:۴۲" },
  { id: "#ORD-2840", customer: "نگار محمدی", initials: "ن", product: "دستگاه NVR هشت کانال", amount: "۸,۴۲۰,۰۰۰", status: "پرداخت شده", tone: "green", date: "امروز، ۱۰:۱۸" },
  { id: "#ORD-2839", customer: "پارسا کریمی", initials: "پ", product: "پکیج نظارتی ۴ کاناله", amount: "۲۴,۶۰۰,۰۰۰", status: "در انتظار پرداخت", tone: "amber", date: "امروز، ۰۹:۵۵" },
  { id: "#ORD-2838", customer: "سارا احمدی", initials: "س", product: "هارد بنفش ۲ ترابایت", amount: "۳,۲۵۰,۰۰۰", status: "ارسال شده", tone: "purple", date: "دیروز، ۱۸:۲۶" },
]

const chartData = [32, 39, 35, 48, 42, 58, 52, 61, 55, 72, 63, 82, 70, 88, 76, 91, 79, 96, 84, 100, 86, 92, 80, 95, 88, 100, 90, 97, 82, 93, 86]

function SalesChart({ range }: { range: string }) {
  const data = range === "۷ روز گذشته" ? chartData.slice(-7) : chartData
  const [labels, setLabels] = useState<string[]>([])
  useEffect(() => {
    const day = 86_400_000
    const n = data.length
    const idx = [0, 1, 2, 3, 4, 5, 6].map((i) => Math.round((i / 6) * (n - 1)))
    setLabels(idx.map((i) => persianDate(new Date(Date.now() - (n - 1 - i) * day), { day: "numeric", month: "long" })))
  }, [data.length])
  const points = data.map((value, index) => `${(index / (data.length - 1)) * 800},${150 - value * 1.28}`).join(" ")
  const area = `0,150 ${points} 800,150`
  return <div className="chart-wrap"><div className="chart-y-labels"><span>۱۲۰ میلیون</span><span>۹۰</span><span>۶۰</span><span>۳۰</span><span>۰</span></div><div className="chart-main"><svg className="sales-chart" viewBox="0 0 800 160" preserveAspectRatio="none" role="img" aria-label="نمودار روند فروش"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#1769ff" stopOpacity=".18"/><stop offset="100%" stopColor="#1769ff" stopOpacity="0"/></linearGradient></defs>{[0, 37.5, 75, 112.5, 150].map(y => <line key={y} x1="0" y1={y} x2="800" y2={y} className="chart-grid" strokeDasharray="3 5" vectorEffect="non-scaling-stroke"/>)}<polygon points={area} fill="url(#chartFill)"/><polyline points={points} fill="none" stroke="#1769ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/></svg><div className="chart-x-labels">{labels.map((l, i) => <span key={i}>{l}</span>)}</div></div></div>
}

export default function AdminDashboard() {
  const section = "داشبورد"
  const [range, setRange] = useState("۳۰ روز گذشته")
  const [status, setStatus] = useState("همه سفارش‌ها")
  const [query, setQuery] = useState("")
  const filteredOrders = useMemo(() => orders.filter((order) => `${order.id} ${order.customer} ${order.product}`.includes(query.trim()) && (status === "همه سفارش‌ها" || ["amber", "blue"].includes(String(order.tone)))), [query, status])
  const title = section === "داشبورد" ? "نمای کلی فروشگاه" : section
  return <>
    
    <div className="page-content"><div className="page-heading"><div><div className="eyebrow"><span className="live-dot"/> <TodayLabel/></div><h1>{title}<span>.</span></h1><p>خوش آمدید محمد، این گزارش عملکرد فروشگاه شماست.</p></div><div className="heading-actions"><Link className="button secondary-button" href="/admin/reports"><Download size={16}/>گزارش‌ها</Link><Link className="button primary-button" href="/admin/products"><Plus size={17}/>افزودن محصول</Link></div></div>
    <section className="stats-grid" aria-label="شاخص‌های عملکرد">
      <article className="stat-card"><div className="stat-head"><span>فروش کل</span><span className="stat-icon blue-icon"><Wallet size={18}/></span></div><div className="stat-value">۱۲۸,۴۵۰,۰۰۰ <small>تومان</small></div><div className="stat-foot"><span className="trend up"><ArrowUpRight size={14}/> ۱۸.۲٪</span><span>نسبت به ماه قبل</span><div className="mini-bars blue-bars">{[30,45,35,60,42,72,53,85,62,95,70,100].map((h,i)=><i style={{height:`${h}%`}} key={i}/>)}</div></div></article>
      <article className="stat-card"><div className="stat-head"><span>سفارش‌های جدید</span><span className="stat-icon violet-icon"><ShoppingBag size={18}/></span></div><div className="stat-value">۲۴۶ <small>سفارش</small></div><div className="stat-foot"><span className="trend up"><ArrowUpRight size={14}/> ۱۲.۵٪</span><span>نسبت به ماه قبل</span><div className="mini-bars violet-bars">{[45,60,38,65,48,78,57,86,62,92,75,100].map((h,i)=><i style={{height:`${h}%`}} key={i}/>)}</div></div></article>
      <article className="stat-card"><div className="stat-head"><span>میانگین ارزش سبد</span><span className="stat-icon cyan-icon"><ShoppingCart size={18}/></span></div><div className="stat-value">۵۲۲,۹۰۰ <small>تومان</small></div><div className="stat-foot"><span className="trend up"><ArrowUpRight size={14}/> ۴.۸٪</span><span>نسبت به ماه قبل</span><div className="mini-bars cyan-bars">{[55,40,62,47,72,54,79,61,85,69,91,100].map((h,i)=><i style={{height:`${h}%`}} key={i}/>)}</div></div></article>
      <article className="stat-card"><div className="stat-head"><span>مشتریان جدید</span><span className="stat-icon amber-icon"><Users size={18}/></span></div><div className="stat-value">۱۸۹ <small>نفر</small></div><div className="stat-foot"><span className="trend down"><ArrowDownLeft size={14}/> ۲.۴٪</span><span>نسبت به ماه قبل</span><div className="mini-bars amber-bars">{[80,63,75,58,70,51,66,48,60,44,57,38].map((h,i)=><i style={{height:`${h}%`}} key={i}/>)}</div></div></article>
    </section>
    <section className="overview-grid"><article className="panel sales-panel"><div className="panel-heading"><div><h2>تحلیل فروش</h2><p>نمایی از عملکرد فروش در بازه انتخابی</p></div><button className="select-button" onClick={() => setRange(range === "۳۰ روز گذشته" ? "۷ روز گذشته" : "۳۰ روز گذشته")}><CalendarDays size={15}/>{range}<ChevronDown size={14}/></button></div><div className="sales-total"><strong>۱۲۸,۴۵۰,۰۰۰</strong><span>تومان</span><span className="trend up"><ArrowUpRight size={14}/> ۱۸.۲٪</span></div><SalesChart range={range}/></article>
    <article className="panel inventory-panel"><div className="panel-heading"><div><h2>وضعیت موجودی</h2><p>نمای کلی انبار شما</p></div><button className="more-button" aria-label="گزینه‌های بیشتر"><MoreHorizontal size={20}/></button></div><div className="inventory-total"><strong>۱,۲۸۴</strong><span>محصول در انبار</span><div className="inventory-ring"><div><b>۷۸٪</b><small>موجودی سالم</small></div></div></div><div className="inventory-legend"><div><i className="legend-blue"/><span>موجودی کافی</span><b>۱,۰۰۲</b></div><div><i className="legend-yellow"/><span>رو به اتمام</span><b>۱۸۴</b></div><div><i className="legend-red"/><span>ناموجود</span><b>۹۸</b></div></div><Link className="inventory-link" href="/admin/reports">مشاهده گزارش انبار<ArrowLeft size={15}/></Link></article></section>
    <section className="orders-section panel"><div className="panel-heading orders-heading"><div><h2>آخرین سفارش‌ها</h2><p>به‌روزرسانی لحظه‌ای سفارش‌های فروشگاه</p></div><div className="orders-controls"><label className="table-search"><Search size={15}/><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="جستجوی سفارش..." aria-label="جستجو در سفارش‌ها"/></label><button className="select-button status-select" onClick={() => setStatus(status === "همه سفارش‌ها" ? "سفارش‌های باز" : "همه سفارش‌ها")}>{status}<ChevronDown size={14}/></button><Link className="view-all" href="/admin/orders">مشاهده همه<ArrowLeft size={14}/></Link></div></div><div className="table-scroll"><table><thead><tr><th>شماره سفارش</th><th>مشتری</th><th>محصول</th><th>مبلغ کل</th><th>وضعیت</th><th>زمان ثبت</th><th></th></tr></thead><tbody>{filteredOrders.map((order)=><tr key={order.id}><td className="order-id" dir="ltr">{order.id}</td><td><div className="customer-cell"><span className={`customer-avatar avatar-${order.tone}`}>{order.initials}</span><b>{order.customer}</b></div></td><td>{order.product}</td><td className="amount-cell">{order.amount} <small>تومان</small></td><td><span className={`order-status status-${order.tone}`}><i/>{order.status}</span></td><td className="date-cell">{order.date}</td><td><button className="row-more" aria-label={`گزینه‌های ${order.id}`}><MoreHorizontal size={18}/></button></td></tr>)}</tbody></table>{filteredOrders.length===0 && <div className="no-results">سفارشی با این مشخصات پیدا نشد.</div>}</div></section>
    <section className="bottom-grid"><article className="panel low-stock"><div className="panel-heading"><div><h2>نیازمند تأمین</h2><p>کالاهایی که موجودی کمی دارند</p></div><span className="warning-count">۳ مورد</span></div><div className="stock-list"><div className="stock-item"><div className="product-thumb camera-thumb"><Camera size={20}/></div><div className="stock-copy"><b>دوربین داهوا HAC-HFW1500</b><span>کد کالا: DH-1500</span></div><div className="stock-level"><b>۲ عدد</b><span>باقی‌مانده</span></div><AlertTriangle size={16} className="stock-alert"/></div><div className="stock-item"><div className="product-thumb nvr-thumb"><Activity size={20}/></div><div className="stock-copy"><b>دستگاه NVR دوازده کانال</b><span>کد کالا: NV-1208</span></div><div className="stock-level"><b>۴ عدد</b><span>باقی‌مانده</span></div><AlertTriangle size={16} className="stock-alert"/></div><div className="stock-item"><div className="product-thumb hard-thumb"><Boxes size={20}/></div><div className="stock-copy"><b>هارد نظارتی ۴ ترابایت</b><span>کد کالا: WD-4TB</span></div><div className="stock-level"><b>۵ عدد</b><span>باقی‌مانده</span></div><AlertTriangle size={16} className="stock-alert"/></div></div><Link className="inventory-link" href="/admin/inventory">مدیریت موجودی<ArrowLeft size={15}/></Link></article><article className="panel activity-panel"><div className="panel-heading"><div><h2>فعالیت‌های اخیر</h2><p>آخرین تغییرات پنل مدیریت</p></div><button className="more-button" aria-label="گزینه‌های بیشتر"><MoreHorizontal size={20}/></button></div><div className="activity-list"><div className="activity-item"><span className="activity-icon activity-green"><Check size={15}/></span><div><b>سفارش جدید ثبت شد</b><p>سفارش <strong>#ORD-2841</strong> توسط آرمان رضایی</p><span>۱۲ دقیقه پیش</span></div></div><div className="activity-item"><span className="activity-icon activity-blue"><Package size={15}/></span><div><b>موجودی محصول به‌روزرسانی شد</b><p>دوربین داهوا ۵ مگاپیکسل · ۱۲ عدد</p><span>۴۵ دقیقه پیش</span></div></div><div className="activity-item"><span className="activity-icon activity-purple"><Users size={15}/></span><div><b>مشتری جدید عضو شد</b><p>الهام موسوی به فروشگاه پیوست</p><span>۱ ساعت پیش</span></div></div></div></article></section>
    <footer className="footer"><span>© ۱۴۰۵ دیدبان شاپ</span><span><CircleHelp size={14}/> مرکز راهنما</span><span><Truck size={14}/> سامانه در وضعیت عادی است <i/></span></footer></div>
  </>
}
