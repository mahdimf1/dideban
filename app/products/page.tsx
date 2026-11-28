import type { Metadata } from "next"
import ProductsPage from "@/components/products-page"
import { listProducts } from "@/lib/catalog"

export const metadata: Metadata = { title: "محصولات" }
export const dynamic = "force-dynamic"

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string }> }) {
  const sp = await searchParams
  const products = listProducts()
  return <ProductsPage products={products} initialQuery={sp.q ?? ""} initialCategory={sp.cat ?? ""} />
}
