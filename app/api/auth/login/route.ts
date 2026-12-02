import { findUserByEmail, publicUser, sessionCookie, signToken, verifyPassword } from "@/lib/auth"
import { error, json } from "@/lib/api"
import { hashPassword } from "@/lib/password"
import { clientIp, rateLimit, resetRateLimit, tooMany } from "@/lib/rate-limit"

// Used so a login for an unknown email costs the same as one for a known email.
const DUMMY_HASH = hashPassword("dummy-password-for-timing")

export const runtime = "nodejs"

export async function POST(req: Request) {
  let body: { email?: string; password?: string }
  try {
    body = await req.json()
  } catch {
    return error("Invalid JSON")
  }

  const email = body.email?.trim().toLowerCase() ?? ""
  const password = body.password ?? ""

  // Two independent limits: per target e-mail (works without a proxy) and per IP (only behind a trusted proxy).
  const emailKey = `login:email:${email}`
  const ip = clientIp(req)
  const byEmail = rateLimit(emailKey, 8, 15 * 60_000)
  if (!byEmail.ok) return tooMany(byEmail.retryAfter)
  if (ip) {
    const byIp = rateLimit(`login:ip:${ip}`, 30, 15 * 60_000)
    if (!byIp.ok) return tooMany(byIp.retryAfter)
  }

  const user = findUserByEmail(email)
  if (!user) {
    verifyPassword(password, DUMMY_HASH)
    return error("Invalid credentials", 401)
  }
  if (!verifyPassword(password, user.password_hash)) {
    return error("Invalid credentials", 401)
  }

  resetRateLimit(emailKey)
  const token = signToken(user)
  console.log("[auth] login user", user.id)
  return json({ user: publicUser(user) }, 200, { "Set-Cookie": sessionCookie(req, token) })
}
