"use client"
import DataPage from "@/components/data-page"
import { adminCustomers, customerTones } from "@/lib/data"
import { fa } from "@/lib/format"

export default function Page() {
  return <DataPage fileName="customers" title="مشتریان" subtitle="مشتریان عادی و همکاران، سابقه خرید و سطح باشگاه" tones={customerTones} statusKey="type" rows={adminCustomers}
    stats={[{ label: "کل مشتریان", value: fa(adminCustomers.length) }, { label: "همکاران", value: fa(adminCustomers.filter((c) => c.type === "همکار").length) }, { label: "جمع خرید", value: `${fa(adminCustomers.reduce((s, c) => s + Number(c.total), 0))} تومان` }]}
    columns={[{ key: "id", label: "کد", kind: "id" }, { key: "name", label: "نام" }, { key: "type", label: "نوع" }, { key: "city", label: "شهر" }, { key: "phone", label: "موبایل" }, { key: "orders", label: "تعداد سفارش", kind: "number" }, { key: "total", label: "جمع خرید", kind: "money" }, { key: "level", label: "سطح", kind: "status" }]}
    addLabel="افزودن مشتری" fields={[{ name: "name", label: "نام" }, { name: "type", label: "نوع", type: "select", options: ["مشتری عادی", "همکار"] }, { name: "city", label: "شهر" }, { name: "phone", label: "موبایل" }]}
    newRow={(v, n) => ({ id: `C-${1022 + n}`, name: v.name, type: v.type ?? "مشتری عادی", city: v.city, phone: v.phone, orders: 0, total: 0, level: "برنزی" })} />
}
