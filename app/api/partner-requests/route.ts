import { cleanText, error, json, readJson, requireUser } from "@/lib/api"
import { getDb } from "@/lib/db"
import { normalizePhone } from "@/lib/otp"

export const runtime = "nodejs"

const KINDS = ["نصاب و پیمانکار", "فروشنده", "شرکت و سازمان"]

export async function POST(req: Request) {
  const auth = requireUser(req)
  if (auth instanceof Response) return auth
  if (auth.role !== "user") return error("حساب شما از قبل همکار یا کارمند است.", 409)
  const b = await readJson(req)
  const name = cleanText(b?.name, 80)
  const phone = normalizePhone(b?.phone)
  const kind = cleanText(b?.kind, 40)
  if (name.length < 3) return error("نام را وارد کنید.")
  if (!phone) return error("شماره موبایل معتبر نیست.")
  if (!KINDS.includes(kind)) return error("نوع فعالیت نامعتبر است.")
  const db = getDb()
  if (db.prepare("SELECT 1 FROM partner_requests WHERE user_id = ? AND status = 'pending'").get(auth.sub)) return error("درخواست قبلی شما در حال بررسی است.", 409)
  db.prepare("INSERT INTO partner_requests (user_id, company, name, phone, kind) VALUES (?, ?, ?, ?, ?)").run(auth.sub, cleanText(b?.company, 100), name, phone, kind)
  return json({ ok: true }, 201)
}

export async function GET(req: Request) {
  const auth = requireUser(req)
  if (auth instanceof Response) return auth
  const row = getDb().prepare("SELECT status, created_at FROM partner_requests WHERE user_id = ? ORDER BY id DESC LIMIT 1").get(auth.sub)
  return json({ request: row ?? null })
}
