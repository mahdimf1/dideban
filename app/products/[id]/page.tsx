import type { Metadata } from "next"
import { notFound } from "next/navigation"
import ProductDetail from "@/components/product-detail"
import { products } from "@/lib/data"

export function generateStaticParams() {
  return products.map((p) => ({ id: String(p.id) }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const p = products.find((x) => String(x.id) === id)
  return { title: p?.name ?? "محصول", description: p?.desc }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = products.find((x) => String(x.id) === id)
  if (!product) notFound()
  return <ProductDetail product={product} />
}
