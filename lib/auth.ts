import { createHmac, timingSafeEqual } from "node:crypto"
import { getDb, type DbUser } from "@/lib/db"
import { hashPassword, verifyPassword } from "@/lib/password"

export { hashPassword, verifyPassword }

const TOKEN_TTL_SEC = 60 * 60 * 24 * 7

function authSecret() {
  const secret = process.env.AUTH_SECRET
  if (!secret) {
    // shortcut: dev-only fallback; set AUTH_SECRET in production
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET is required in production")
    }
    return "dev-only-change-me"
  }
  return secret
}

function b64url(input: Buffer | string) {
  const buf = typeof input === "string" ? Buffer.from(input) : input
  return buf.toString("base64url")
}

export type AuthTokenPayload = {
  sub: number
  email: string
  role: "user" | "admin"
  exp: number
}

export function signToken(user: Pick<DbUser, "id" | "email" | "role">): string {
  const payload: AuthTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SEC,
  }
  const body = b64url(JSON.stringify(payload))
  const sig = createHmac("sha256", authSecret()).update(body).digest("base64url")
  return `${body}.${sig}`
}

export function verifyToken(token: string): AuthTokenPayload | null {
  const [body, sig] = token.split(".")
  if (!body || !sig) return null
  const expected = createHmac("sha256", authSecret()).update(body).digest("base64url")
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as AuthTokenPayload
    if (!payload?.sub || !payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}

export function userFromAuthHeader(header: string | null): AuthTokenPayload | null {
  if (!header?.startsWith("Bearer ")) return null
  return verifyToken(header.slice(7).trim())
}

export function findUserByEmail(email: string): DbUser | undefined {
  return getDb().prepare("SELECT * FROM users WHERE email = ?").get(email.trim()) as DbUser | undefined
}

export function createUser(email: string, password: string, role: "user" | "admin" = "user"): DbUser {
  const result = getDb()
    .prepare("INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)")
    .run(email.trim().toLowerCase(), hashPassword(password), role)
  return getDb().prepare("SELECT * FROM users WHERE id = ?").get(Number(result.lastInsertRowid)) as DbUser
}
