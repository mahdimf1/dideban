import { createHmac, randomInt, timingSafeEqual } from "node:crypto"
import { getDb, type DbUser } from "@/lib/db"
import { rateLimit } from "@/lib/rate-limit"
import { sendOtpSms, smsConfigured } from "@/lib/sms"

const CODE_TTL_MS = 2 * 60_000
const MAX_ATTEMPTS = 5

export const toLatinDigits = (value: string) =>
  value.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))

export function normalizePhone(input: unknown): string | null {
  const phone = toLatinDigits(typeof input === "string" ? input.trim() : "")
  return /^09\d{9}$/.test(phone) ? phone : null
}

function secret() {
  return process.env.AUTH_SECRET || "dev-only-change-me"
}
const hashCode = (phone: string, code: string) => createHmac("sha256", secret()).update(`${phone}:${code}`).digest("hex")

export type OtpRequestResult =
  | { ok: true }
  | { ok: false; status: 429; retryAfter: number }
  | { ok: false; status: 503 | 502; error: string }

export async function requestOtp(phone: string): Promise<OtpRequestResult> {
  if (!smsConfigured()) return { ok: false, status: 503, error: "ورود با پیامک هنوز پیکربندی نشده است." }
  const limited = rateLimit(`otp:req:${phone}`, 3, 10 * 60_000)
  if (!limited.ok) return { ok: false, status: 429, retryAfter: limited.retryAfter }
  const code = String(randomInt(100_000, 1_000_000))
  const now = Date.now()
  getDb()
    .prepare("INSERT INTO otp_codes (phone, code_hash, expires_at, attempts, created_at) VALUES (?, ?, ?, 0, ?) ON CONFLICT(phone) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0, created_at = excluded.created_at")
    .run(phone, hashCode(phone, code), now + CODE_TTL_MS, now)
  const sent = await sendOtpSms(phone, code)
  if (!sent.ok) {
    getDb().prepare("DELETE FROM otp_codes WHERE phone = ?").run(phone)
    console.error("[otp] sms failed", sent.error)
    return { ok: false, status: 502, error: "ارسال پیامک ناموفق بود؛ دوباره تلاش کنید." }
  }
  return { ok: true }
}

export type OtpVerifyResult = { ok: true; user: DbUser } | { ok: false; error: string; status: 400 | 429 }

export function verifyOtp(phone: string, code: string): OtpVerifyResult {
  const db = getDb()
  const row = db.prepare("SELECT * FROM otp_codes WHERE phone = ?").get(phone) as
    | { code_hash: string; expires_at: number; attempts: number }
    | undefined
  const bad: OtpVerifyResult = { ok: false, error: "کد نامعتبر یا منقضی شده است.", status: 400 }
  if (!row || row.expires_at < Date.now()) {
    if (row) db.prepare("DELETE FROM otp_codes WHERE phone = ?").run(phone)
    return bad
  }
  if (row.attempts >= MAX_ATTEMPTS) {
    db.prepare("DELETE FROM otp_codes WHERE phone = ?").run(phone)
    return { ok: false, error: "تعداد تلاش‌ها زیاد است؛ کد جدید بگیرید.", status: 429 }
  }
  db.prepare("UPDATE otp_codes SET attempts = attempts + 1 WHERE phone = ?").run(phone)
  const a = Buffer.from(row.code_hash)
  const b = Buffer.from(hashCode(phone, toLatinDigits(code).trim()))
  if (a.length !== b.length || !timingSafeEqual(a, b)) return bad
  db.prepare("DELETE FROM otp_codes WHERE phone = ?").run(phone) // one-time use

  let user = db.prepare("SELECT * FROM users WHERE phone = ?").get(phone) as DbUser | undefined
  if (!user) {
    // Phone-only account: synthetic e-mail (column is NOT NULL/UNIQUE) and an unusable password hash.
    const result = db.prepare("INSERT INTO users (email, password_hash, role, phone) VALUES (?, '!', 'user', ?)").run(`${phone}@phone.dideban.local`, phone)
    user = db.prepare("SELECT * FROM users WHERE id = ?").get(Number(result.lastInsertRowid)) as DbUser
  }
  return { ok: true, user }
}
