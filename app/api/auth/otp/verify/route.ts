import { error, json, readJson } from "@/lib/api"
import { publicUser, sessionCookie, signToken } from "@/lib/auth"
import { normalizePhone, verifyOtp } from "@/lib/otp"

export const runtime = "nodejs"

export async function POST(req: Request) {
  const body = await readJson<{ phone?: unknown; code?: unknown }>(req)
  const phone = normalizePhone(body?.phone)
  const code = typeof body?.code === "string" ? body.code : ""
  if (!phone || !/^[0-9۰-۹٠-٩]{6}$/.test(code.trim())) return error("شماره یا کد نامعتبر است.")
  const result = verifyOtp(phone, code)
  if (!result.ok) return error(result.error, result.status)
  return json({ user: publicUser(result.user) }, 200, { "Set-Cookie": sessionCookie(req, signToken(result.user)) })
}
