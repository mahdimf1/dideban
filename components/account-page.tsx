"use client"

import { useState } from "react"
import { apiOtpRequest } from "@/lib/client-api"
import { ROLE_LABEL } from "@/lib/permissions"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { useAuth } from "@/components/auth-provider"
import MyOrders from "@/components/my-orders"

export default function AccountPage() {
  const { user, login, register, loginWithOtp, logout } = useAuth()
  const router = useRouter()
  const search = useSearchParams()
  // Only same-site paths: "//evil.com" or "https://..." would be an open redirect.
  const rawNext = search.get("next") ?? ""
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/checkout"
  const [mode, setMode] = useState<"login" | "register" | "otp">("login")
  const [phone, setPhone] = useState("")
  const [code, setCode] = useState("")
  const [codeSent, setCodeSent] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setBusy(true)
    try {
      if (mode === "otp") {
        if (!codeSent) {
          await apiOtpRequest(phone)
          setCodeSent(true)
          return
        }
        await loginWithOtp(phone, code)
      } else if (mode === "login") await login(email, password)
      else await register(email, password)
      router.push(next)
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا")
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <div className="pg-wrap">
        <h1 className="pg-title">حساب کاربری</h1>
        {user ? (
          <div className="fm-card" style={{ maxWidth: 420 }}>
            <p>
              وارد شده‌اید: <b dir="ltr">{user.phone ?? user.email}</b> ({ROLE_LABEL[user.role]})
            </p>
            <div className="fm-grid" style={{ marginTop: 12 }}>
              <Link href="/checkout" className="btn-primary">
                رفتن به تسویه
              </Link>
              <button type="button" className="btn-ghost" onClick={() => void logout()}>
                خروج
              </button>
            </div>
          </div>
        ) : (
          <form className="fm-card" style={{ maxWidth: 420 }} onSubmit={submit}>
            <div className="product-tabs" role="tablist" aria-label="ورود یا ثبت‌نام">
              <button type="button" className={mode === "login" ? "tab-active" : ""} onClick={() => setMode("login")}>
                ورود
              </button>
              <button type="button" className={mode === "register" ? "tab-active" : ""} onClick={() => setMode("register")}>
                ثبت‌نام
              </button>
              <button type="button" className={mode === "otp" ? "tab-active" : ""} onClick={() => { setMode("otp"); setError("") }}>
                ورود با پیامک
              </button>
            </div>
            {mode === "otp" ? (
              <>
                <div className="fm-field">
                  <label htmlFor="phone">شماره موبایل</label>
                  <input id="phone" dir="ltr" inputMode="numeric" placeholder="09121234567" value={phone} onChange={(e) => setPhone(e.target.value)} disabled={codeSent} required />
                </div>
                {codeSent && (
                  <div className="fm-field">
                    <label htmlFor="code">کد ۶ رقمی پیامک‌شده</label>
                    <input id="code" dir="ltr" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} required />
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="fm-field">
                  <label htmlFor="email">ایمیل</label>
                  <input id="email" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="fm-field">
                  <label htmlFor="password">رمز عبور</label>
                  <input id="password" type="password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
                </div>
              </>
            )}
            {error && <em className="fm-err">{error}</em>}
            <button type="submit" className="btn-primary btn-block" disabled={busy}>
              {busy ? "لطفاً صبر کنید…" : mode === "otp" ? (codeSent ? "تأیید و ورود" : "ارسال کد") : mode === "login" ? "ورود" : "ثبت‌نام"}
            </button>
          </form>
        )}
        {user && <MyOrders />}
      </div>
      <StoreFooter />
    </main>
  )
}
