import { NextResponse } from "next/server"
import { readSession, type AuthTokenPayload } from "@/lib/auth"
import { getDb } from "@/lib/db"
import { can, type Permission } from "@/lib/permissions"

export function json(data: unknown, status = 200, headers?: Record<string, string>) {
  return NextResponse.json(data, { status, headers })
}

export function error(message: string, status = 400) {
  return json({ error: message }, status)
}

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"])

/**
 * CSRF defence for cookie-authenticated, state-changing requests (SameSite=Lax is the first layer).
 * A browser always sends Origin (or at least Sec-Fetch-Site) on cross-site POSTs; we require them to be same-origin.
 */
function csrfBlocked(req: Request): boolean {
  const origin = req.headers.get("origin")
  const host = req.headers.get("x-forwarded-host") ?? new URL(req.url).host
  if (origin) {
    try {
      return new URL(origin).host !== host
    } catch {
      return true
    }
  }
  const site = req.headers.get("sec-fetch-site")
  if (site) return site !== "same-origin" && site !== "none"
  return true // cookie session without any browser evidence: refuse
}

export function requireUser(req: Request): AuthTokenPayload | Response {
  const session = readSession(req)
  if (!session) return error("Unauthorized", 401)
  if (session.viaCookie && !SAFE_METHODS.has(req.method) && csrfBlocked(req)) return error("Forbidden", 403)
  const { payload } = session
  // Re-read the user on every request: deleted accounts, role changes and revoked sessions apply immediately.
  const row = getDb().prepare("SELECT id, email, role, token_version FROM users WHERE id = ?").get(payload.sub) as
    | { id: number; email: string; role: AuthTokenPayload["role"]; token_version: number }
    | undefined
  if (!row || row.token_version !== (payload.tv ?? 0)) return error("Unauthorized", 401)
  return { ...payload, email: row.email, role: row.role }
}

export function requirePermission(req: Request, permission: Permission): AuthTokenPayload | Response {
  const user = requireUser(req)
  if (user instanceof Response) return user
  if (!can(user.role, permission)) return error("Forbidden", 403)
  return user
}

/** Kept for existing callers: "admin" means full access. */
export function requireAdmin(req: Request): AuthTokenPayload | Response {
  const user = requireUser(req)
  if (user instanceof Response) return user
  if (user.role !== "admin") return error("Forbidden", 403)
  return user
}

export function parseId(value: string): number | null {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : null
}

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T | null> {
  try {
    const data = await req.json()
    return data && typeof data === "object" ? (data as T) : null
  } catch {
    return null
  }
}

export function pageParams(url: URL, maxSize = 50) {
  const page = Math.max(1, Math.floor(Number(url.searchParams.get("page"))) || 1)
  const size = Math.min(maxSize, Math.max(1, Math.floor(Number(url.searchParams.get("size"))) || 20))
  return { page, size, offset: (page - 1) * size }
}

export const cleanText = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "")

/** Escapes % and _ so user input is matched literally by LIKE ... ESCAPE '\\'. */
export const likeTerm = (q: string) => `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`
