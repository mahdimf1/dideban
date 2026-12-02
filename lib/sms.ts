// SMS adapter. Providers: "kavenegar" (needs an account) | "memory" (tests only) | "console" (development only).
// NOTE: the Kavenegar calls follow its public REST API but have NOT been run against a real account.

export type SmsResult = { ok: true } | { ok: false; error: string }

export function smsConfigured(): boolean {
  const p = process.env.SMS_PROVIDER
  if (p === "kavenegar") return Boolean(process.env.SMS_API_KEY)
  if (p === "memory") return process.env.NODE_ENV === "test"
  if (p === "console") return process.env.NODE_ENV !== "production"
  return false
}

type G = typeof globalThis & { __sms?: { phone: string; text: string }[] }

async function kavenegar(path: string, params: Record<string, string>): Promise<SmsResult> {
  const url = new URL(`https://api.kavenegar.com/v1/${encodeURIComponent(process.env.SMS_API_KEY ?? "")}/${path}.json`)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) })
    const data = (await res.json().catch(() => null)) as { return?: { status?: number } } | null
    return res.ok && data?.return?.status === 200 ? { ok: true } : { ok: false, error: `provider status ${data?.return?.status ?? res.status}` }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "network error" }
  }
}

export async function sendSms(phone: string, text: string): Promise<SmsResult> {
  if (!smsConfigured()) return { ok: false, error: "SMS is not configured" }
  const provider = process.env.SMS_PROVIDER
  if (provider === "memory") {
    const g = globalThis as G
    ;(g.__sms ??= []).push({ phone, text })
    return { ok: true }
  }
  if (provider === "console") {
    console.log("[sms:console]", phone, text)
    return { ok: true }
  }
  return kavenegar("sms/send", { receptor: phone, sender: process.env.SMS_SENDER ?? "", message: text })
}

/** OTP via a pre-approved Kavenegar template when SMS_OTP_TEMPLATE is set, otherwise as a normal message. */
export async function sendOtpSms(phone: string, code: string): Promise<SmsResult> {
  if (process.env.SMS_PROVIDER === "kavenegar" && process.env.SMS_OTP_TEMPLATE) {
    return kavenegar("verify/lookup", { receptor: phone, token: code, template: process.env.SMS_OTP_TEMPLATE })
  }
  return sendSms(phone, `کد ورود دیدبان: ${code}`)
}
