"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Package, ShoppingCart, Users, Wallet } from "lucide-react"
import TodayLabel from "@/components/today-label"
import { useAuth } from "@/components/auth-provider"
import { Notice, OrderBadge, Panel, dbDate, money, useApi } from "@/components/admin/kit"
import { ORDER_STATUSES, ORDER_STATUS_LABEL } from "@/lib/order-status"
import { fa, persianDate } from "@/lib/format"

type Stats = {
  revenue: { cur: number; prev: number }
  orders: { cur: number; prev: number }
  aov: number
  customers: { cur: number; prev: number }
  statusCounts: Record<string, number>
  series: { date: string; revenue: number }[]
  lowStock: { threshold: number; count: number; items: { id: number; name: string; sku: string | null; stock: number }[] }
  recent: { id: number; total_price: number; status: string; created_at: string; recipient_name: string; email: string }[]
}

function Trend({ cur, prev }: { cur: number; prev: number }) {
  if (!prev) return <small>{cur ? "بدون دورهٔ قبل" : "—"}</small>
  const pct = Math.round(((cur - prev) / prev) * 100)
  return <small style={{ color: pct >= 0 ? "#12a150" : "#e5484d", fontWeight: 700 }} dir="ltr">{pct >= 0 ? "+" : ""}{fa(pct)}٪ نسبت به ۳۰ روز قبل</small>
}

function Stat({ icon: Icon, label, value, cur, prev }: { icon: typeof Wallet; label: string; value: string; cur: number; prev: number }) {
  return (
    <article className="stat-card">
      <div className="stat-head"><span>{label}</span><Icon size={18} /></div>
      <div className="stat-value">{value}</div>
      <Trend cur={cur} prev={prev} />
    </article>
  )
}

function SalesChart({ series }: { series: Stats["series"] }) {
  const max = Math.max(1, ...series.map((s) => s.revenue))
  const n = series.length
  const points = series.map((s, i) => `${(i / Math.max(1, n - 1)) * 800},${150 - (s.revenue / max) * 140}`).join(" ")
  const labelIdx = [0, 1, 2, 3, 4, 5, 6].map((i) => Math.round((i / 6) * (n - 1)))
  const fmt = (v: number) => fa(Math.round((v / 1_000_000) * 10) / 10)
  return (
    <div className="chart-wrap">
      <div className="chart-y-labels"><span>{fmt(max)} م</span><span>{fmt(max * 0.75)}</span><span>{fmt(max * 0.5)}</span><span>{fmt(max * 0.25)}</span><span>۰</span></div>
      <div className="chart-main">
        <svg className="sales-chart" viewBox="0 0 800 160" preserveAspectRatio="none" role="img" aria-label="نمودار فروش روزانه">
          <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#1769ff" stopOpacity=".18" /><stop offset="100%" stopColor="#1769ff" stopOpacity="0" /></linearGradient></defs>
          {[0, 37.5, 75, 112.5, 150].map((y) => <line key={y} x1="0" y1={y} x2="800" y2={y} className="chart-grid" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />)}
          <polygon points={`0,150 ${points} 800,150`} fill="url(#chartFill)" />
          <polyline points={points} fill="none" stroke="#1769ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="chart-x-labels">{labelIdx.map((i) => <span key={i}>{persianDate(new Date(`${series[i].date}T12:00:00Z`), { day: "numeric", month: "long" })}</span>)}</div>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const { data, error, loading } = useApi<Stats>("/api/admin/stats")
  const [days, setDays] = useState(30)
  const series = data ? data.series.slice(-days) : []
  const total7or30 = series.reduce((s, x) => s + x.revenue, 0)

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <div className="eyebrow"><span className="live-dot" /> <TodayLabel /></div>
          <h1>نمای کلی فروشگاه<span>.</span></h1>
          <p>خوش آمدید{user?.name ? ` ${user.name}` : ""}؛ آمار زیر مستقیماً از پایگاه داده خوانده می‌شود (فقط سفارش‌های پرداخت‌شده به بعد در فروش حساب می‌شوند).</p>
        </div>
      </div>
      <Notice error={error} loading={loading && !data} />
      {data && (
        <>
          <section className="stats-grid" aria-label="شاخص‌های ۳۰ روز اخیر">
            <Stat icon={Wallet} label="فروش ۳۰ روز اخیر" value={money(data.revenue.cur)} cur={data.revenue.cur} prev={data.revenue.prev} />
            <Stat icon={ShoppingCart} label="سفارش‌های پرداخت‌شده" value={fa(data.orders.cur)} cur={data.orders.cur} prev={data.orders.prev} />
            <Stat icon={Users} label="مشتریان جدید" value={fa(data.customers.cur)} cur={data.customers.cur} prev={data.customers.prev} />
            <article className="stat-card"><div className="stat-head"><span>میانگین سفارش</span><Package size={18} /></div><div className="stat-value">{money(data.aov)}</div><small>{fa(data.lowStock.count)} کالا کم‌موجودی</small></article>
          </section>

          <Panel title={`روند فروش: ${money(total7or30)}`} tools={
            <select className="dp-select" value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="بازه">
              <option value={7}>۷ روز گذشته</option><option value={30}>۳۰ روز گذشته</option>
            </select>}>
            <SalesChart series={series} />
          </Panel>

          <Panel title="وضعیت سفارش‌ها">
            <div className="stats-grid">
              {ORDER_STATUSES.map((s) => <article className="stat-card" key={s}><div className="stat-head"><span>{ORDER_STATUS_LABEL[s]}</span></div><div className="stat-value">{fa(data.statusCounts[s] ?? 0)}</div></article>)}
            </div>
          </Panel>

          <Panel title="آخرین سفارش‌ها" tools={<Link className="view-all" href="/admin/orders">مشاهده همه<ArrowLeft size={14} /></Link>}>
            <div className="table-scroll"><table>
              <thead><tr><th>شماره</th><th>مشتری</th><th>مبلغ</th><th>وضعیت</th><th>زمان</th></tr></thead>
              <tbody>{data.recent.map((o) => (
                <tr key={o.id}><td className="order-id" dir="ltr">DB-{o.id}</td><td>{o.recipient_name || o.email}</td><td><b>{money(o.total_price)}</b></td><td><OrderBadge status={o.status} /></td><td>{dbDate(o.created_at)}</td></tr>
              ))}</tbody>
            </table></div>
            <Notice empty={data.recent.length === 0} />
          </Panel>

          <Panel title={`هشدار موجودی (حداکثر ${fa(data.lowStock.threshold)} عدد)`} tools={<Link className="inventory-link" href="/admin/inventory">مدیریت موجودی<ArrowLeft size={15} /></Link>}>
            <div className="table-scroll"><table>
              <thead><tr><th>کد</th><th>کالا</th><th>موجودی</th></tr></thead>
              <tbody>{data.lowStock.items.map((p) => <tr key={p.id}><td dir="ltr">{p.sku ?? p.id}</td><td>{p.name}</td><td><span className="dp-low">{fa(p.stock)}</span></td></tr>)}</tbody>
            </table></div>
            <Notice empty={data.lowStock.items.length === 0} />
          </Panel>
        </>
      )}
    </div>
  )
}
