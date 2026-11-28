import Storefront from "@/components/storefront"
import { listProducts } from "@/lib/catalog"

export const dynamic = "force-dynamic"

export default function HomePage() {
  const products = listProducts()
  return <Storefront products={products} />
}
