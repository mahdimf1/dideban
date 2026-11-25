"use client"
import DataPage from "@/components/data-page"
import { adminShipments, shipTones } from "@/lib/data"
import { fa } from "@/lib/format"

const car = ["تیپاکس", "پست پیشتاز", "پیک موتوری"]
export default function Page() {
  return <DataPage fileName="shipments" title="ارسال و رهگیری" subtitle="مرسوله‌ها، حامل‌ها و کد رهگیری" tones={shipTones} statusKey="status" rows={adminShipments}
    stats={[{ label: "مرسوله‌ها", value: fa(adminShipments.length) }, { label: "در مسیر", value: fa(adminShipments.filter((s) => s.status === "در مسیر").length) }, { label: "تحویل‌شده", value: fa(adminShipments.filter((s) => s.status === "تحویل شد").length) }]}
    columns={[{ key: "id", label: "شماره", kind: "id" }, { key: "order", label: "سفارش" }, { key: "carrier", label: "حامل" }, { key: "city", label: "مقصد" }, { key: "weight", label: "وزن" }, { key: "tracking", label: "کد رهگیری" }, { key: "status", label: "وضعیت", kind: "status" }]}
    addLabel="ثبت مرسوله" fields={[{ name: "order", label: "شماره سفارش" }, { name: "carrier", label: "حامل", type: "select", options: car }, { name: "city", label: "مقصد" }, { name: "tracking", label: "کد رهگیری" }]}
    newRow={(v, n) => ({ id: `SH-${5522 + n}`, order: v.order, carrier: v.carrier ?? car[0], city: v.city, weight: "—", tracking: v.tracking, status: "آماده ارسال" })} />
}
