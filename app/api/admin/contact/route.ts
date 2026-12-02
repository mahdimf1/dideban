import { error, json, pageParams, readJson, requirePermission } from "@/lib/api"
import { getDb } from "@/lib/db"

export const runtime = "nodejs"

export async function GET(req: Request) {
  const auth = requirePermission(req, "tickets.manage")
  if (auth instanceof Response) return auth
  const { size, offset } = pageParams(new URL(req.url))
  return json({ items: getDb().prepare("SELECT id, name, phone, message, handled, created_at FROM contact_messages ORDER BY handled, id DESC LIMIT ? OFFSET ?").all(size, offset) })
}

export async function PATCH(req: Request) {
  const auth = requirePermission(req, "tickets.manage")
  if (auth instanceof Response) return auth
  const b = await readJson(req)
  const id = Number(b?.id)
  if (!b || !Number.isInteger(id)) return error("درخواست نامعتبر است.")
  getDb().prepare("UPDATE contact_messages SET handled = ? WHERE id = ?").run(b.handled === false ? 0 : 1, id)
  return json({ ok: true })
}
