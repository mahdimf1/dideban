import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import InvoicePage from "@/components/invoice-page"

export const metadata: Metadata = { title: "فاکتور", robots: { index: false } }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  if (!Number.isInteger(id) || id < 1) notFound()
  return (
    <main className="storefront" dir="rtl">
      <div className="no-print"><StoreHeader /></div>
      <div className="pg-wrap"><InvoicePage id={id} /></div>
      <div className="no-print"><StoreFooter /></div>
    </main>
  )
}
