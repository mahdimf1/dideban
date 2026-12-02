import { cleanText, error, json, parseId, readJson, requireUser } from "@/lib/api"
import { getDb } from "@/lib/db"
import { can } from "@/lib/permissions"

export const runtime = "nodejs"

type Ctx = { params: Promise<{ id: string }> }
type Ticket = { id: number; user_id: number; subject: string; status: string; created_at: string; updated_at: string }

function load(req: Request, id: number | null) {
  const auth = requireUser(req)
  if (auth instanceof Response) return { ok: false as const, res: auth }
  if (!id) return { ok: false as const, res: error("شناسه نامعتبر است.") }
  const db = getDb()
  const ticket = db.prepare("SELECT * FROM tickets WHERE id = ?").get(id) as Ticket | undefined
  const staff = can(auth.role, "tickets.manage")
  // same answer for missing and foreign tickets
  if (!ticket || (!staff && ticket.user_id !== auth.sub)) return { ok: false as const, res: error("Not found", 404) }
  return { ok: true as const, auth, db, ticket, staff }
}

export async function GET(req: Request, ctx: Ctx) {
  const r = load(req, parseId((await ctx.params).id))
  if (!r.ok) return r.res
  const messages = r.db.prepare("SELECT m.id, m.is_staff, m.body, m.created_at FROM ticket_messages m WHERE m.ticket_id = ? ORDER BY m.id").all(r.ticket.id)
  return json({ ticket: r.ticket, messages })
}

export async function POST(req: Request, ctx: Ctx) {
  const r = load(req, parseId((await ctx.params).id))
  if (!r.ok) return r.res
  const b = await readJson(req)
  const body = cleanText(b?.body, 4000)
  if (body.length < 2) return error("متن پیام را بنویسید.")
  if (r.ticket.status === "closed") return error("این تیکت بسته شده است.", 409)
  r.db.prepare("INSERT INTO ticket_messages (ticket_id, user_id, is_staff, body) VALUES (?, ?, ?, ?)").run(r.ticket.id, r.auth.sub, r.staff && r.ticket.user_id !== r.auth.sub ? 1 : 0, body)
  r.db.prepare("UPDATE tickets SET status = ?, updated_at = datetime('now') WHERE id = ?").run(r.staff && r.ticket.user_id !== r.auth.sub ? "answered" : "open", r.ticket.id)
  return json({ ok: true }, 201)
}

export async function PATCH(req: Request, ctx: Ctx) {
  const r = load(req, parseId((await ctx.params).id))
  if (!r.ok) return r.res
  const b = await readJson<{ status?: unknown }>(req)
  if (b?.status !== "closed" && b?.status !== "open" && b?.status !== "answered") return error("وضعیت نامعتبر است.")
  if (!r.staff && b.status !== "closed") return error("Forbidden", 403) // customers may only close their own ticket
  r.db.prepare("UPDATE tickets SET status = ?, updated_at = datetime('now') WHERE id = ?").run(b.status, r.ticket.id)
  return json({ ok: true })
}
