import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { articles } from "@/lib/content"
import { fa } from "@/lib/format"

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const a = articles.find((x) => x.slug === slug)
  return { title: a?.title ?? "مقاله", description: a?.summary }
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const a = articles.find((x) => x.slug === slug)
  if (!a) notFound()
  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <article className="pg-wrap article">
        <nav className="pg-crumbs" aria-label="مسیر"><Link href="/">خانه</Link> / <Link href="/learn">آموزش</Link></nav>
        <h1 className="pg-title">{a.title}</h1>
        <p className="pg-note">{fa(a.minutes)} دقیقه مطالعه</p>
        {a.body.map((t, i) => <p key={i}>{t}</p>)}
        <div className="article-cta">
          <Link href="/tools" className="btn-ghost">ابزارهای محاسبه</Link>
          <Link href="/products" className="btn-primary">مشاهده محصولات</Link>
        </div>
      </article>
      <StoreFooter />
    </main>
  )
}
