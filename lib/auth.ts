import { createHmac, timingSafeEqual } from "node:crypto"
import { getDb, type DbUser } from "@/lib/db"
import { hashPassword, verifyPassword } from "@/lib/password"
import type { Role } from "@/lib/permissions"

export { hashPassword, verifyPassword }

const TOKEN_TTL_SEC = 60 * 60 * 24 * 7

const WEAK_SECRETS = ["change-me-in-production-please", "dev-only-change-me", "replace-with-long-random-string"]

function authSecret() {
  const secret = process.env.AUTH_SECRET
  const building = process.env.NEXT_PHASE === "phase-production-build"
  if (process.env.NODE_ENV === "production" && !building) {
    // Fail closed: with a missing or well-known secret anyone could forge an admin token.
    if (!secret || secret.length < 32 || WEAK_SECRETS.includes(secret)) {
      throw new Error("AUTH_SECRET must be a random string of at least 32 characters in production")
    }
    return secret
  }
  return secret || "dev-only-change-me"
}

function b64url(input: Buffer | string) {
  const buf = typeof input === "string" ? Buffer.from(input) : input
  return buf.toString("base64url")
}

export type AuthTokenPayload = {
  sub: number
  email: string
  role: Role
  /** token_version at issue time; bumping it in the DB revokes every older session. */
  tv?: number
  exp: number
}

export function signToken(user: Pick<DbUser, "id" | "email" | "role"> & { token_version?: number }): string {
  const payload: AuthTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    tv: user.token_version ?? 0,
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

export const SESSION_COOKIE = "didban_session"

export function userFromAuthHeader(header: string | null): AuthTokenPayload | null {
  if (!header?.startsWith("Bearer ")) return null
  return verifyToken(header.slice(7).trim())
}

/** Session = HttpOnly cookie (browser) or Bearer header (scripts/tests). Reports which one was used (CSRF rules differ). */
export function readSession(req: Request): { payload: AuthTokenPayload; viaCookie: boolean } | null {
  const cookie = req.headers.get("cookie")
  if (cookie) {
    for (const part of cookie.split(";")) {
      const [name, ...rest] = part.trim().split("=")
      if (name === SESSION_COOKIE) {
        const payload = verifyToken(rest.join("="))
        if (payload) return { payload, viaCookie: true }
      }
    }
  }
  const bearer = userFromAuthHeader(req.headers.get("authorization"))
  return bearer ? { payload: bearer, viaCookie: false } : null
}

function isHttps(req: Request) {
  return req.headers.get("x-forwarded-proto") === "https" || new URL(req.url).protocol === "https:"
}

/** Set-Cookie value. `Secure` is added automatically when the request came in over HTTPS. */
export function sessionCookie(req: Request, token: string | null): string {
  const base = `${SESSION_COOKIE}=${token ?? ""}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${token ? TOKEN_TTL_SEC : 0}`
  return isHttps(req) ? `${base}; Secure` : base
}

export function publicUser(user: Pick<DbUser, "id" | "email" | "role" | "name" | "phone">) {
  return { id: user.id, email: user.email, role: user.role, name: user.name, phone: user.phone }
}

export function findUserByEmail(email: string): DbUser | undefined {
  return getDb().prepare("SELECT * FROM users WHERE email = ?").get(email.trim()) as DbUser | undefined
}

export function createUser(email: string, password: string, role: Role = "user"): DbUser {
  const result = getDb()
    .prepare("INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)")
    .run(email.trim().toLowerCase(), hashPassword(password), role)
  return getDb().prepare("SELECT * FROM users WHERE id = ?").get(Number(result.lastInsertRowid)) as DbUser
}
