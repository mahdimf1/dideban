import { error, json, pageParams, readJson, requirePermission } from "@/lib/api"
import { getDb } from "@/lib/db"

export const runtime = "nodejs"

export async function GET(req: Request) {
  const auth = requirePermission(req, "partners.manage")
  if (auth instanceof Response) return auth
  const { size, offset } = pageParams(new URL(req.url))
  const items = getDb().prepare("SELECT r.id, r.user_id, r.company, r.name, r.phone, r.kind, r.status, r.created_at, u.email FROM partner_requests r JOIN users u ON u.id = r.user_id ORDER BY (r.status = 'pending') DESC, r.id DESC LIMIT ? OFFSET ?").all(size, offset)
  return json({ items })
}

export async function PATCH(req: Request) {
  const auth = requirePermission(req, "partners.manage")
  if (auth instanceof Response) return auth
  const b = await readJson(req)
  const id = Number(b?.id)
  if (!b || !Number.isInteger(id) || (b.status !== "approved" && b.status !== "rejected")) return error("درخواست نامعتبر است.")
  const db = getDb()
  const r = db.prepare("SELECT id, user_id, status FROM partner_requests WHERE id = ?").get(id) as { id: number; user_id: number; status: string } | undefined
  if (!r) return error("پیدا نشد.", 404)
  if (r.status !== "pending") return error("این درخواست قبلاً بررسی شده است.", 409)
  db.exec("BEGIN")
  try {
    db.prepare("UPDATE partner_requests SET status = ? WHERE id = ?").run(b.status, id)
    // only plain customers are promoted; staff roles are never overwritten
    if (b.status === "approved") db.prepare("UPDATE users SET role = 'partner', token_version = token_version + 1 WHERE id = ? AND role = 'user'").run(r.user_id)
    db.exec("COMMIT")
  } catch (err) {
    db.exec("ROLLBACK")
    throw err
  }
  return json({ ok: true })
}
