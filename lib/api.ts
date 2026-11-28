import { NextResponse } from "next/server"
import { userFromAuthHeader, type AuthTokenPayload } from "@/lib/auth"

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status })
}

export function error(message: string, status = 400) {
  return json({ error: message }, status)
}

export function requireUser(req: Request): AuthTokenPayload | Response {
  const user = userFromAuthHeader(req.headers.get("authorization"))
  if (!user) return error("Unauthorized", 401)
  return user
}

export function requireAdmin(req: Request): AuthTokenPayload | Response {
  const user = requireUser(req)
  if (user instanceof Response) return user
  if (user.role !== "admin") return error("Forbidden", 403)
  return user
}
