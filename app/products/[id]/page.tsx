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
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    brand: { "@type": "Brand", name: product.brand },
    description: product.desc,
    aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviews },
    offers: { "@type": "Offer", priceCurrency: "IRR", price: product.price * 10, availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <ProductDetail product={product} />
    </>
  )
}
