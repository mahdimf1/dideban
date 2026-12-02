import { error, json, parseId, readJson, requirePermission } from "@/lib/api"
import { getDb } from "@/lib/db"
import { isRole } from "@/lib/permissions"

export const runtime = "nodejs"

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = requirePermission(req, "customers.roles")
  if (auth instanceof Response) return auth
  const id = parseId((await ctx.params).id)
  const body = await readJson<{ role?: unknown }>(req)
  if (!id || !body || !isRole(body.role)) return error("نقش نامعتبر است.")
  if (id === auth.sub) return error("نقش حساب خودتان را نمی‌توانید تغییر دهید.", 403)
  const db = getDb()
  const user = db.prepare("SELECT id, role FROM users WHERE id = ?").get(id) as { id: number; role: string } | undefined
  if (!user) return error("کاربر پیدا نشد.", 404)
  if (user.role === "admin" && body.role !== "admin") {
    const admins = (db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'").get() as { n: number }).n
    if (admins <= 1) return error("آخرین مدیر کل را نمی‌توان تنزل داد.", 409)
  }
  // bump token_version: every existing session of that user must re-authenticate with the new role
  db.prepare("UPDATE users SET role = ?, token_version = token_version + 1 WHERE id = ?").run(body.role, id)
  return json({ ok: true })
}
