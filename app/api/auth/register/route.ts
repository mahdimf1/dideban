import { createUser, findUserByEmail, publicUser, sessionCookie, signToken } from "@/lib/auth"
import { error, json } from "@/lib/api"
import { clientIp, rateLimit, tooMany } from "@/lib/rate-limit"

export const runtime = "nodejs"

export async function POST(req: Request) {
  let body: { email?: string; password?: string }
  try {
    body = await req.json()
  } catch {
    return error("Invalid JSON")
  }

  // Per IP behind a trusted proxy, otherwise one global cap so a bot cannot mass-create accounts.
  const limited = rateLimit(`register:${clientIp(req) ?? "global"}`, clientIp(req) ? 10 : 60, 60 * 60_000)
  if (!limited.ok) return tooMany(limited.retryAfter)

  const email = body.email?.trim().toLowerCase() ?? ""
  const password = body.password ?? ""
  if (!email.includes("@") || password.length < 8) {
    return error("email and password (min 8 chars) required")
  }
  if (findUserByEmail(email)) return error("Email already registered", 409)

  const user = createUser(email, password, "user")
  const token = signToken(user)
  console.log("[auth] register user", user.id)
  return json({ user: publicUser(user) }, 201, { "Set-Cookie": sessionCookie(req, token) })
}
