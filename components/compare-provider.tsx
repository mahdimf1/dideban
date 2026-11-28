"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"

const KEY = "didban-compare"
export const MAX_COMPARE = 4

type Ctx = { ids: number[]; has: (id: number) => boolean; toggle: (id: number) => void; remove: (id: number) => void; clear: () => void; full: boolean }
const CompareContext = createContext<Ctx | null>(null)

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<number[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]")
      if (Array.isArray(raw)) setIds(raw.filter((x) => typeof x === "number").slice(0, MAX_COMPARE))
    } catch {}
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try { localStorage.setItem(KEY, JSON.stringify(ids)) } catch {}
  }, [ids, ready])

  const toggle = useCallback((id: number) => setIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= MAX_COMPARE ? p : [...p, id])), [])
  const remove = useCallback((id: number) => setIds((p) => p.filter((x) => x !== id)), [])
  const clear = useCallback(() => setIds([]), [])

  const value = useMemo<Ctx>(() => ({ ids, has: (id) => ids.includes(id), toggle, remove, clear, full: ids.length >= MAX_COMPARE }), [ids, toggle, remove, clear])
  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>
}

export function useCompare() {
  const ctx = useContext(CompareContext)
  if (!ctx) throw new Error("useCompare must be used inside CompareProvider")
  return ctx
}
