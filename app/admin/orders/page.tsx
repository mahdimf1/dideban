"use client"
import DataPage from "@/components/data-page"
import { adminOrders, orderTones } from "@/lib/data"
import { fa } from "@/lib/format"

export default function Page() {
  const total = adminOrders.reduce((s, o) => s + Number(o.amount), 0)
  return <DataPage fileName="orders" title="سفارش‌ها" subtitle="مدیریت و پیگیری سفارش‌های مشتریان" tones={orderTones} statusKey="status" rows={adminOrders}
    stats={[{ label: "کل سفارش‌ها", value: fa(adminOrders.length) }, { label: "جمع فروش", value: `${fa(total)} تومان` }, { label: "در انتظار پرداخت", value: fa(adminOrders.filter((o) => o.status === "در انتظار پرداخت").length) }]}
    columns={[{ key: "id", label: "شماره", kind: "id" }, { key: "customer", label: "مشتری" }, { key: "product", label: "کالا" }, { key: "city", label: "شهر" }, { key: "amount", label: "مبلغ", kind: "money" }, { key: "status", label: "وضعیت", kind: "status" }, { key: "date", label: "زمان" }]}
    addLabel="ثبت سفارش دستی" fields={[{ name: "customer", label: "نام مشتری" }, { name: "product", label: "کالا" }, { name: "city", label: "شهر" }, { name: "amount", label: "مبلغ (تومان)", type: "number" }, { name: "status", label: "وضعیت", type: "select", options: Object.keys(orderTones) }]}
    newRow={(v, n) => ({ id: `ORD-${2842 + n}`, customer: v.customer, product: v.product, city: v.city, amount: Number(v.amount), status: v.status ?? Object.keys(orderTones)[0], date: "همین الان" })} />
}
