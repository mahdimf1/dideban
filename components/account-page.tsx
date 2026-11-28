"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { useAuth } from "@/components/auth-provider"

export default function AccountPage() {
  const { user, login, register, logout } = useAuth()
  const router = useRouter()
  const search = useSearchParams()
  const next = search.get("next") || "/checkout"
  const [mode, setMode] = useState<"login" | "register">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setBusy(true)
    try {
      if (mode === "login") await login(email, password)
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
              وارد شده‌اید: <b dir="ltr">{user.email}</b> ({user.role === "admin" ? "ادمین" : "کاربر"})
            </p>
            <div className="fm-grid" style={{ marginTop: 12 }}>
              <Link href="/checkout" className="btn-primary">
                رفتن به تسویه
              </Link>
              <button type="button" className="btn-ghost" onClick={logout}>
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
            </div>
            <div className="fm-field">
              <label htmlFor="email">ایمیل</label>
              <input id="email" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="fm-field">
              <label htmlFor="password">رمز عبور</label>
              <input
                id="password"
                type="password"
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>
            {error && <em className="fm-err">{error}</em>}
            <button type="submit" className="btn-primary btn-block" disabled={busy}>
              {busy ? "لطفاً صبر کنید…" : mode === "login" ? "ورود" : "ثبت‌نام"}
            </button>
          </form>
        )}
      </div>
      <StoreFooter />
    </main>
  )
}
