import { json } from "@/lib/api"
import { clientIp, rateLimit, tooMany } from "@/lib/rate-limit"
import { searchProducts } from "@/lib/search"

export const runtime = "nodejs"

export async function GET(req: Request) {
  const ip = clientIp(req)
  const limited = rateLimit(`search:${ip ?? "global"}`, ip ? 120 : 1200, 60_000)
  if (!limited.ok) return tooMany(limited.retryAfter)
  const q = new URL(req.url).searchParams.get("q") ?? ""
  return json({ items: searchProducts(q) })
}
