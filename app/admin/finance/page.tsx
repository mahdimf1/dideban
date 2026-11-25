"use client"
import DataPage from "@/components/data-page"
import { adminTransactions, txTones } from "@/lib/data"
import { fa } from "@/lib/format"

export default function Page() {
  const ok = adminTransactions.filter((t) => t.status === "موفق")
  return <DataPage fileName="transactions" title="تراکنش‌ها" subtitle="پرداخت‌ها، بازگشت وجه و وضعیت مالی سفارش‌ها" tones={txTones} statusKey="status" rows={adminTransactions}
    stats={[{ label: "تراکنش موفق", value: fa(ok.length) }, { label: "مجموع دریافتی", value: `${fa(ok.reduce((s, t) => s + Number(t.amount), 0))} تومان` }, { label: "ناموفق یا در بررسی", value: fa(adminTransactions.length - ok.length) }]}
    columns={[{ key: "id", label: "شناسه", kind: "id" }, { key: "ref", label: "سفارش" }, { key: "method", label: "روش" }, { key: "amount", label: "مبلغ", kind: "money" }, { key: "status", label: "وضعیت", kind: "status" }, { key: "date", label: "زمان" }]} />
}
