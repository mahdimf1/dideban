"use client"

import Link from "next/link"
import { useAuth } from "@/components/auth-provider"

function Notice({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <main className="storefront" dir="rtl">
      <div className="pg-wrap">
        <div className="pg-empty">
          <h1 className="pg-title">{title}</h1>
          {children}
        </div>
      </div>
    </main>
  )
}

/**
 * UI gate for /admin. The session comes from the HttpOnly cookie via /api/auth/me, which re-reads the
 * role from the database. Real protection is enforced by every /api/admin route; this only hides the screens.
 */
export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { loading, user, permissions } = useAuth()
  if (loading) return <Notice title="در حال بررسی دسترسی…" />
  if (!user) {
    return (
      <Notice title="ورود کارکنان لازم است">
        <Link href="/account?next=/admin" className="btn-primary">ورود</Link>
      </Notice>
    )
  }
  if (permissions.length === 0) {
    return (
      <Notice title="دسترسی ندارید">
        <p>این بخش فقط برای کارکنان فروشگاه است.</p>
        <Link href="/" className="btn-primary">بازگشت به فروشگاه</Link>
      </Notice>
    )
  }
  return <>{children}</>
}
