"use client"

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react"
import { COUPONS, FREE_SHIPPING_FROM, bundleDiscountOf, computeTotals, isValidCoupon } from "@/lib/pricing"

export type CartItem = { id: string; name: string; price: number; qty: number; kind?: string; bundle?: boolean }

// Prices, coupons and shipping rules live in lib/pricing.ts so the server can enforce the same rules.
export { COUPONS, FREE_SHIPPING_FROM }

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotal: number
  bundleSubtotal: number
  bundleDiscount: number
  coupon: string
  discount: number
  add: (item: Omit<CartItem, "qty">, qty?: number) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
  applyCoupon: (code: string) => boolean
}

const CartContext = createContext<CartContextValue | null>(null)
// shortcut: guest cart stays in localStorage until checkout posts to /api/orders
const KEY = "didban-cart"

type StoredCart = { items: CartItem[]; coupon: string }
const EMPTY: StoredCart = { items: [], coupon: "" }

function parseCart(raw: string | null): StoredCart {
  if (!raw) return EMPTY
  try {
    const data = JSON.parse(raw) as { items?: unknown; coupon?: unknown }
    return {
      items: Array.isArray(data.items) ? (data.items as CartItem[]) : [],
      coupon: typeof data.coupon === "string" ? data.coupon : "",
    }
  } catch {
    return EMPTY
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

function writeCart(next: StoredCart) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  emit()
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const { items, coupon } = useMemo(() => parseCart(raw), [raw])

  const add = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    const current = parseCart(localStorage.getItem(KEY))
    const found = current.items.find((i) => i.id === item.id)
    const nextItems = found
      ? current.items.map((i) => (i.id === item.id ? { ...i, qty: Math.min(i.qty + qty, 99) } : i))
      : [...current.items, { ...item, qty }]
    writeCart({ ...current, items: nextItems })
  }, [])

  const setQty = useCallback((id: string, qty: number) => {
    const current = parseCart(localStorage.getItem(KEY))
    writeCart({
      ...current,
      items: current.items.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(qty, 99)) } : i)),
    })
  }, [])

  const remove = useCallback((id: string) => {
    const current = parseCart(localStorage.getItem(KEY))
    writeCart({ ...current, items: current.items.filter((i) => i.id !== id) })
  }, [])

  const clear = useCallback(() => {
    writeCart(EMPTY)
  }, [])

  const applyCoupon = useCallback((code: string) => {
    const c = code.trim().toUpperCase()
    if (!isValidCoupon(c)) return false
    const current = parseCart(localStorage.getItem(KEY))
    writeCart({ ...current, coupon: c })
    return true
  }, [])

  const value = useMemo<CartContextValue>(() => {
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0)
    const bundleSubtotal = items.filter((i) => i.bundle).reduce((sum, i) => sum + i.price * i.qty, 0)
    const totals = computeTotals({ subtotal, bundleSubtotal, coupon })
    return {
      items,
      count: items.reduce((sum, i) => sum + i.qty, 0),
      subtotal,
      bundleSubtotal,
      bundleDiscount: bundleDiscountOf(bundleSubtotal),
      coupon,
      discount: totals.couponDiscount,
      add,
      setQty,
      remove,
      clear,
      applyCoupon,
    }
  }, [items, coupon, add, setQty, remove, clear, applyCoupon])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used inside CartProvider")
  return ctx
}
