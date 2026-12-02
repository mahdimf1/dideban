import type { Metadata } from "next"
import { Suspense } from "react"
import TrackPage from "@/components/track-page"

export const metadata: Metadata = { title: "پیگیری سفارش" }

export default function Page() {
  return (
    <Suspense fallback={<main className="storefront" dir="rtl"><div className="pg-wrap"><p>در حال بارگذاری…</p></div></main>}>
      <TrackPage />
    </Suspense>
  )
}
