import Link from "next/link"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"

export default function NotFound() {
  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <div className="pg-wrap"><div className="pg-empty"><h1 className="pg-title">صفحه پیدا نشد</h1><p>آدرس را بررسی کنید یا به صفحهٔ اصلی بازگردید.</p><Link href="/" className="btn-primary">بازگشت به خانه</Link></div></div>
      <StoreFooter />
    </main>
  )
}
