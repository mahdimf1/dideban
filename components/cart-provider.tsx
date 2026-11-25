"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"

export type CartItem = { id: string; name: string; price: number; qty: number; kind?: string }

export const COUPONS: Record<string, number> = { DIDBAN10: 0.1, NASB5: 0.05 }
export const FREE_SHIPPING_FROM = 10_000_000

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotal: number
  coupon: string
  discount: number
  add: (item: Omit<CartItem, "qty">, qty?: number) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
  applyCoupon: (code: string) => boolean
}

const CartContext = createContext<CartContextValue | null>(null)
const KEY = "didban-cart"

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [coupon, setCoupon] = useState("")
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) {
        const data = JSON.parse(raw)
        if (Array.isArray(data.items)) setItems(data.items)
        if (typeof data.coupon === "string") setCoupon(data.coupon)
      }
    } catch {}
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(KEY, JSON.stringify({ items, coupon }))
    } catch {}
  }, [items, coupon, ready])

  const add = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i.id === item.id)
      if (found) return prev.map((i) => (i.id === item.id ? { ...i, qty: Math.min(i.qty + qty, 99) } : i))
      return [...prev, { ...item, qty }]
    })
  }, [])

  const setQty = useCallback((id: string, qty: number) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(qty, 99)) } : i)))
  }, [])

  const remove = useCallback((id: string) => setItems((prev) => prev.filter((i) => i.id !== id)), [])
  const clear = useCallback(() => {
    setItems([])
    setCoupon("")
  }, [])

  const applyCoupon = useCallback((code: string) => {
    const c = code.trim().toUpperCase()
    if (c in COUPONS) {
      setCoupon(c)
      return true
    }
    return false
  }, [])

  const value = useMemo<CartContextValue>(() => {
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0)
    return {
      items,
      count: items.reduce((sum, i) => sum + i.qty, 0),
      subtotal,
      coupon,
      discount: Math.round(subtotal * (COUPONS[coupon] ?? 0)),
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
