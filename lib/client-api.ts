import type { Permission, Role } from "@/lib/permissions"

export type AuthUser = { id: number; email: string; role: Role; name: string; phone: string | null }

/** The session lives in an HttpOnly cookie that JavaScript cannot read; the browser attaches it automatically. */
export async function parse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error((data as { error?: string }).error || `HTTP ${res.status}`)
  return data as T
}

export async function apiSend<T = unknown>(method: "POST" | "PATCH" | "PUT" | "DELETE", url: string, body?: unknown): Promise<T> {
  return parse<T>(
    await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  )
}

export async function apiGet<T = unknown>(url: string, signal?: AbortSignal): Promise<T> {
  return parse<T>(await fetch(url, { cache: "no-store", signal }))
}

export const apiMe = () => apiGet<{ user: AuthUser | null; permissions: Permission[] }>("/api/auth/me")
export const apiRegister = (email: string, password: string) => apiSend<{ user: AuthUser }>("POST", "/api/auth/register", { email, password })
export const apiLogin = (email: string, password: string) => apiSend<{ user: AuthUser }>("POST", "/api/auth/login", { email, password })
export const apiLogout = () => apiSend("POST", "/api/auth/logout")
export const apiOtpRequest = (phone: string) => apiSend<{ ok: true; expiresInSec: number }>("POST", "/api/auth/otp/request", { phone })
export const apiOtpVerify = (phone: string, code: string) => apiSend<{ user: AuthUser }>("POST", "/api/auth/otp/verify", { phone, code })

export type OrderPayload = {
  items: { product_id: number; quantity: number; bundle?: boolean }[]
  coupon: string
  shipping_method: string
  payment_method: string
  recipient: { name: string; phone: string; province: string; city: string; address: string; postal: string }
}

export const apiCreateOrder = (payload: OrderPayload) =>
  apiSend<{ order: { id: number; total_price: number; status: string } }>("POST", "/api/orders", payload)

export type OrderRow = {
  id: number
  total_price: number
  status: string
  created_at: string
  province?: string
  city?: string
  address?: string
  recipient_name?: string
  carrier?: string
  tracking_code?: string
}
export type OrderItemRow = { product_id: number; quantity: number; price_at_time: number; name: string; bundle?: number }

export const apiListOrders = () => apiGet<{ items: OrderRow[] }>("/api/orders")
export const apiGetOrder = (id: number) => apiGet<{ order: OrderRow; items: OrderItemRow[] }>(`/api/orders/${id}`)
export const apiSetOrderStatus = (id: number, status: string) => apiSend<{ order: OrderRow }>("PATCH", `/api/orders/${id}`, { status })
