import { findUserByEmail, signToken, verifyPassword } from "@/lib/auth"
import { error, json } from "@/lib/api"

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
  const user = findUserByEmail(email)
  if (!user || !verifyPassword(password, user.password_hash)) {
    return error("Invalid credentials", 401)
  }

  const token = signToken(user)
  console.log("[auth] login", user.email)
  return json({ token, user: { id: user.id, email: user.email, role: user.role } })
}
