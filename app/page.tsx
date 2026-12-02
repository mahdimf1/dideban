import Storefront from "@/components/storefront"
import { listProductCards } from "@/lib/catalog"

export const dynamic = "force-dynamic"

export default function HomePage() {
  // Full catalog for designer quotes; featured section slices client-side.
  const products = listProductCards()
  return <Storefront products={products} />
}
