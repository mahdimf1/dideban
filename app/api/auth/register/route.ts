import { createUser, findUserByEmail, signToken } from "@/lib/auth"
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
  if (!email.includes("@") || password.length < 8) {
    return error("email and password (min 8 chars) required")
  }
  if (findUserByEmail(email)) return error("Email already registered", 409)

  const user = createUser(email, password, "user")
  const token = signToken(user)
  console.log("[auth] register", user.email)
  return json({ token, user: { id: user.id, email: user.email, role: user.role } }, 201)
}
