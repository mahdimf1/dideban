"use client"
import DataPage from "@/components/data-page"
import { adminReports } from "@/lib/data"
import { fa } from "@/lib/format"

export default function Page() {
  return <DataPage fileName="reports" title="گزارش‌ها" subtitle="گزارش‌های فروش، مالی و انبار؛ با دکمه «خروجی اکسل» فهرست را دریافت کنید" rows={adminReports}
    stats={[{ label: "گزارش‌های موجود", value: fa(adminReports.length) }]}
    columns={[{ key: "id", label: "کد", kind: "id" }, { key: "name", label: "گزارش" }, { key: "range", label: "بازه" }, { key: "updated", label: "آخرین تولید" }, { key: "format", label: "قالب" }]} />
}
