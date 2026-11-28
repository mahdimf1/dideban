import type { Metadata } from "next"
import Link from "next/link"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { articles } from "@/lib/content"
import { fa } from "@/lib/format"

export const metadata: Metadata = { title: "مرکز آموزش", description: "راهنمای انتخاب و نصب دوربین مداربسته، شبکه و دزدگیر." }

export default function Page() {
  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <div className="pg-wrap">
        <h1 className="pg-title">مرکز آموزش</h1>
        <p className="pg-lead">راهنماهای کاربردی برای انتخاب و نصب درست تجهیزات امنیتی.</p>
        <div className="learn-grid">
          {articles.map((a) => (
            <Link key={a.slug} href={`/learn/${a.slug}`} className="learn-card">
              <h2>{a.title}</h2>
              <p>{a.summary}</p>
              <small>{fa(a.minutes)} دقیقه مطالعه</small>
            </Link>
          ))}
        </div>
      </div>
      <StoreFooter />
    </main>
  )
}
