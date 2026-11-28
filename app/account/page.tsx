import type { Metadata } from "next"
import { Suspense } from "react"
import AccountPage from "@/components/account-page"

export const metadata: Metadata = { title: "حساب کاربری" }

export default function Page() {
  return (
    <Suspense fallback={<main className="storefront" dir="rtl"><div className="pg-wrap"><p>در حال بارگذاری…</p></div></main>}>
      <AccountPage />
    </Suspense>
  )
}
