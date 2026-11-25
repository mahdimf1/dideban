"use client"
import DataPage from "@/components/data-page"
import { adminTickets, ticketTones } from "@/lib/data"
import { fa } from "@/lib/format"

const pr = ["کم", "متوسط", "بالا"]
export default function Page() {
  return <DataPage fileName="tickets" title="تیکت‌های پشتیبانی" subtitle="درخواست‌های مشتریان و همکاران" tones={ticketTones} statusKey="status" rows={adminTickets}
    stats={[{ label: "کل تیکت‌ها", value: fa(adminTickets.length) }, { label: "باز", value: fa(adminTickets.filter((t) => t.status === "باز").length) }]}
    columns={[{ key: "id", label: "شماره", kind: "id" }, { key: "subject", label: "موضوع" }, { key: "customer", label: "مشتری" }, { key: "priority", label: "اولویت" }, { key: "status", label: "وضعیت", kind: "status" }, { key: "date", label: "تاریخ" }]}
    addLabel="تیکت جدید" fields={[{ name: "subject", label: "موضوع" }, { name: "customer", label: "مشتری" }, { name: "priority", label: "اولویت", type: "select", options: pr }]}
    newRow={(v, n) => ({ id: `T-${3302 + n}`, subject: v.subject, customer: v.customer, priority: v.priority ?? pr[0], status: "باز", date: "امروز" })} />
}
