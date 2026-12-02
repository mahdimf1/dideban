import { cleanText, error, json, pageParams, readJson, requireUser } from "@/lib/api"
import { getDb } from "@/lib/db"
import { can } from "@/lib/permissions"
import { rateLimit, tooMany } from "@/lib/rate-limit"

export const runtime = "nodejs"

export async function GET(req: Request) {
  const auth = requireUser(req)
  if (auth instanceof Response) return auth
  const url = new URL(req.url)
  const { size, offset } = pageParams(url)
  const all = url.searchParams.get("all") === "1" && can(auth.role, "tickets.manage")
  const status = url.searchParams.get("status")
  const where = [all ? "1=1" : "t.user_id = ?"]
  const args: (string | number)[] = all ? [] : [auth.sub]
  if (status === "open" || status === "answered" || status === "closed") { where.push("t.status = ?"); args.push(status) }
  const items = getDb()
    .prepare(`SELECT t.id, t.subject, t.status, t.created_at, t.updated_at, u.email FROM tickets t JOIN users u ON u.id = t.user_id WHERE ${where.join(" AND ")} ORDER BY t.updated_at DESC, t.id DESC LIMIT ? OFFSET ?`)
    .all(...args, size, offset)
  return json({ items })
}

export async function POST(req: Request) {
  const auth = requireUser(req)
  if (auth instanceof Response) return auth
  const limited = rateLimit(`ticket:${auth.sub}`, 5, 60 * 60_000)
  if (!limited.ok) return tooMany(limited.retryAfter)
  const b = await readJson(req)
  const subject = cleanText(b?.subject, 120)
  const body = cleanText(b?.body, 4000)
  if (subject.length < 3 || body.length < 5) return error("موضوع و متن پیام را کامل بنویسید.")
  const db = getDb()
  db.exec("BEGIN")
  try {
    const t = db.prepare("INSERT INTO tickets (user_id, subject) VALUES (?, ?)").run(auth.sub, subject)
    const id = Number(t.lastInsertRowid)
    db.prepare("INSERT INTO ticket_messages (ticket_id, user_id, is_staff, body) VALUES (?, ?, 0, ?)").run(id, auth.sub, body)
    db.exec("COMMIT")
    return json({ ticket: { id, subject, status: "open" } }, 201)
  } catch (err) {
    db.exec("ROLLBACK")
    throw err
  }
}
