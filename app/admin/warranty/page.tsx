"use client"
import DataPage from "@/components/data-page"
import { adminWarranty, warrantyTones } from "@/lib/data"
import { fa } from "@/lib/format"

export default function Page() {
  return <DataPage fileName="warranty" title="خدمات و گارانتی" subtitle="پیگیری گارانتی با شماره سریال" tones={warrantyTones} statusKey="status" rows={adminWarranty}
    stats={[{ label: "کل پرونده‌ها", value: fa(adminWarranty.length) }, { label: "گارانتی فعال", value: fa(adminWarranty.filter((w) => w.status === "فعال").length) }]}
    columns={[{ key: "id", label: "شماره", kind: "id" }, { key: "item", label: "کالا" }, { key: "serial", label: "سریال" }, { key: "customer", label: "مشتری" }, { key: "expires", label: "پایان گارانتی" }, { key: "status", label: "وضعیت", kind: "status" }]}
    addLabel="ثبت گارانتی" fields={[{ name: "item", label: "کالا" }, { name: "serial", label: "شماره سریال" }, { name: "customer", label: "مشتری" }, { name: "expires", label: "پایان گارانتی" }]}
    newRow={(v, n) => ({ id: `W-${802 + n}`, item: v.item, serial: v.serial, customer: v.customer, expires: v.expires, status: "فعال" })} />
}
