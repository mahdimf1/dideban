import type { Metadata } from "next"
import ProductsPage from "@/components/products-page"

export const metadata: Metadata = { title: "محصولات" }

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string }> }) {
  const sp = await searchParams
  return <ProductsPage initialQuery={sp.q ?? ""} initialCategory={sp.cat ?? ""} />
}
