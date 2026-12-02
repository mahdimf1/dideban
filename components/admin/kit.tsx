"use client"

import { useCallback, useEffect, useState } from "react"
import { X } from "lucide-react"
import { apiGet } from "@/lib/client-api"
import { labelOf } from "@/lib/order-status"
import { fa, persianDate } from "@/lib/format"

/** Fetches JSON, keeps showing the previous data while reloading. `reload()` refetches. */
export function useApi<T>(url: string | null) {
  const [tick, setTick] = useState(0)
  const key = `${url}#${tick}`
  const [res, setRes] = useState<{ key: string; data: T | null; error: string } | null>(null)

  useEffect(() => {
    if (!url) return
    const controller = new AbortController()
    apiGet<T>(url, controller.signal)
      .then((data) => setRes({ key, data, error: "" }))
      .catch((err: Error) => {
        if (err.name !== "AbortError") setRes((prev) => ({ key, data: prev?.data ?? null, error: err.message }))
      })
    return () => controller.abort()
  }, [url, key])

  const fresh = res?.key === key
  return { data: res?.data ?? null, error: fresh ? res.error : "", loading: !fresh, reload: useCallback(() => setTick((t) => t + 1), []) }
}

export const dbDate = (s: string) => persianDate(new Date(s.replace(" ", "T") + "Z"), { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })
export const money = (n: number) => `${fa(n)} تومان`

const TONE: Record<string, string> = { pending: "amber", paid: "green", processing: "blue", shipped: "purple", delivered: "green", cancelled: "red", expired: "red", returned: "red" }
export function OrderBadge({ status }: { status: string }) {
  return <span className={`order-status status-${TONE[status] ?? "blue"}`}>{labelOf(status)}</span>
}
export function Badge({ children, tone = "blue" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`order-status status-${tone}`}>{children}</span>
}

export function AdminPage({ title, subtitle, actions, children }: { title: string; subtitle?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
        {actions && <div className="heading-actions">{actions}</div>}
      </div>
      {children}
    </div>
  )
}

export function Panel({ title, tools, children }: { title?: string; tools?: React.ReactNode; children: React.ReactNode }) {
  return (
    <article className="panel orders-section">
      {(title || tools) && (
        <div className="panel-heading orders-heading">
          <div>{title && <h2>{title}</h2>}</div>
          {tools && <div className="dp-tools">{tools}</div>}
        </div>
      )}
      {children}
    </article>
  )
}

export function Notice({ error, loading, empty }: { error?: string; loading?: boolean; empty?: boolean }) {
  if (error) return <p className="dp-empty" role="alert" style={{ color: "#e5484d" }}>{error}</p>
  if (loading) return <p className="dp-empty">در حال بارگذاری…</p>
  if (empty) return <p className="dp-empty">موردی پیدا نشد.</p>
  return null
}

export function Pager({ page, size, total, onPage }: { page: number; size: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / size))
  if (pages <= 1) return null
  return (
    <div className="dp-tools" style={{ justifyContent: "center", padding: 12 }}>
      <button type="button" className="button secondary-button" disabled={page <= 1} onClick={() => onPage(page - 1)}>قبلی</button>
      <span>{fa(page)} از {fa(pages)}</span>
      <button type="button" className="button secondary-button" disabled={page >= pages} onClick={() => onPage(page + 1)}>بعدی</button>
    </div>
  )
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])
  return (
    <div className="dp-modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="dp-dialog">
        <div className="dp-dialog-head"><h2>{title}</h2><button type="button" className="icon-button" aria-label="بستن" onClick={onClose}><X size={18} /></button></div>
        {children}
      </div>
    </div>
  )
}

export function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return <div className="fm-field"><label htmlFor={id}>{label}</label>{children}</div>
}

/** Runs an async action with busy + error state, then calls onDone. */
export function useAction(onDone?: () => void) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const run = useCallback(async (fn: () => Promise<unknown>) => {
    setBusy(true)
    setError("")
    try {
      await fn()
      onDone?.()
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا")
      return false
    } finally {
      setBusy(false)
    }
  }, [onDone])
  return { run, busy, error, clear: () => setError("") }
}

export function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}
