import type { Metadata } from "next"
import { notFound } from "next/navigation"
import ProductDetail from "@/components/product-detail"
import { getProduct, listProducts } from "@/lib/catalog"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const p = getProduct(Number(id))
  return {
    title: p ? `${p.name}${p.nameEn ? ` | ${p.nameEn}` : ""}` : "محصول",
    description: p?.desc,
  }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = getProduct(Number(id))
  if (!product) notFound()
  const related = listProducts()
    .filter((p) => p.id !== product.id && (p.category === product.category || p.kind === product.kind))
    .slice(0, 4)
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.nameEn || product.name,
    alternateName: product.name,
    sku: product.sku,
    mpn: product.model,
    brand: { "@type": "Brand", name: product.brand },
    description: product.desc,
    image: product.image ? [product.image] : undefined,
    aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviews },
    offers: {
      "@type": "Offer",
      priceCurrency: "IRR",
      price: product.price * 10,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <ProductDetail key={product.id} product={product} related={related} />
    </>
  )
}
