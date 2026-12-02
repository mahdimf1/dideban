import { json } from "@/lib/api"
import { sessionCookie } from "@/lib/auth"

export const runtime = "nodejs"

export async function POST(req: Request) {
  return json({ ok: true }, 200, { "Set-Cookie": sessionCookie(req, null) })
}
