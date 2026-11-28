"use client"

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react"

const KEY = "didban-compare"
export const MAX_COMPARE = 4

type Ctx = {
  ids: number[]
  has: (id: number) => boolean
  toggle: (id: number) => void
  remove: (id: number) => void
  clear: () => void
  full: boolean
}

const CompareContext = createContext<Ctx | null>(null)

function parseIds(raw: string | null): number[] {
  if (!raw) return []
  try {
    const data = JSON.parse(raw) as unknown
    if (!Array.isArray(data)) return []
    return data.filter((x): x is number => typeof x === "number").slice(0, MAX_COMPARE)
  } catch {
    return []
  }
}

const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange)
  window.addEventListener("storage", onStoreChange)
  return () => {
    listeners.delete(onStoreChange)
    window.removeEventListener("storage", onStoreChange)
  }
}

function getSnapshot() {
  return localStorage.getItem(KEY)
}

function getServerSnapshot() {
  return null
}

function writeIds(ids: number[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids))
  } catch {}
  emit()
}

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const ids = useMemo(() => parseIds(raw), [raw])

  const toggle = useCallback((id: number) => {
    const current = parseIds(localStorage.getItem(KEY))
    if (current.includes(id)) writeIds(current.filter((x) => x !== id))
    else if (current.length < MAX_COMPARE) writeIds([...current, id])
  }, [])

  const remove = useCallback((id: number) => {
    writeIds(parseIds(localStorage.getItem(KEY)).filter((x) => x !== id))
  }, [])

  const clear = useCallback(() => writeIds([]), [])

  const value = useMemo<Ctx>(
    () => ({
      ids,
      has: (id) => ids.includes(id),
      toggle,
      remove,
      clear,
      full: ids.length >= MAX_COMPARE,
    }),
    [ids, toggle, remove, clear],
  )

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>
}

export function useCompare() {
  const ctx = useContext(CompareContext)
  if (!ctx) throw new Error("useCompare must be used inside CompareProvider")
  return ctx
}
